import { ObjectId } from 'mongodb';
import { db } from './db.js';

// Every function takes the logged-in user's id and includes it in every query, so a user can only read or change their own lists

// todos: { _id, userId, text, done, categoryId: ObjectId | null, createdAt, updatedAt }
// categories: { _id, userId, name, createdAt }

const todos = db.collection('todos');
const categories = db.collection('categories');

export const MAX_TODO_LENGTH = 5000;
export const MAX_CATEGORY_LENGTH = 50;

// string id from url/form -> ObjectId, or null if it's not a real 24 char id
/** @param {unknown} id */
export function toObjectId(id) {
	return typeof id === 'string' && /^[a-f0-9]{24}$/i.test(id) ? new ObjectId(id) : null;
}

// trims the text -> null if empty or too long
/**
 * @param {unknown} value
 * @param {number} max
 */
function cleanText(value, max) {
	if (typeof value !== 'string') return null;
	const text = value.trim();
	return text.length > 0 && text.length <= max ? text : null;
}

// ObjectId can't be sent to the page -> change ids to strings
/** @param {import('mongodb').WithId<import('mongodb').Document>} doc */
function serializeTodo(doc) {
	return {
		id: doc._id.toString(),
		text: doc.text,
		done: doc.done,
		categoryId: doc.categoryId ? doc.categoryId.toString() : null,
		createdAt: doc.createdAt
	};
}

/** @param {import('mongodb').WithId<import('mongodb').Document>} doc */
function serializeCategory(doc) {
	return { id: doc._id.toString(), name: doc.name };
}

// indexes -> makes the queries faster
let indexesReady = false;
async function ensureIndexes() {
	if (indexesReady) return;
	indexesReady = true;
	await Promise.all([
		todos.createIndex({ userId: 1, done: 1, createdAt: -1 }),
		categories.createIndex({ userId: 1, name: 1 })
	]);
}

// TODOS

// user's todos, newest first 
/**
 * @param {string} userId
 * @param {{ done?: boolean, categoryId?: string | null }} [options]
 */
export async function listTodos(userId, { done = false, categoryId = null } = {}) {
	await ensureIndexes();
	/** @type {import('mongodb').Filter<import('mongodb').Document>} */
	const filter = { userId, done };
	if (categoryId) {
		const catId = toObjectId(categoryId);
		if (!catId) return [];
		filter.categoryId = catId;
	}
	const docs = await todos.find(filter).sort({ createdAt: -1 }).toArray();
	return docs.map(serializeTodo);
}

// new todo -> returns its id, or null if text is empty
/**
 * @param {string} userId
 * @param {unknown} rawText
 * @param {string | null} [categoryId]
 */
export async function createTodo(userId, rawText, categoryId = null) {
	const text = cleanText(rawText, MAX_TODO_LENGTH);
	if (!text) return null;

	// only use the category if it's this user's
	const catId = categoryId ? await ownedCategoryId(userId, categoryId) : null;
	const now = new Date();
	const result = await todos.insertOne({
		userId,
		text,
		done: false,
		categoryId: catId,
		createdAt: now,
		updatedAt: now
	});
	return result.insertedId.toString();
}

// one todo -> null if bad id or not this user's
/**
 * @param {string} userId
 * @param {string} id
 */
export async function getTodo(userId, id) {
	const _id = toObjectId(id);
	if (!_id) return null;
	const doc = await todos.findOne({ _id, userId });
	return doc ? serializeTodo(doc) : null;
}

// edit todo text -> true if it worked
/**
 * @param {string} userId
 * @param {string} id
 * @param {unknown} rawText
 */
export async function updateTodoText(userId, id, rawText) {
	const _id = toObjectId(id);
	const text = cleanText(rawText, MAX_TODO_LENGTH);
	if (!_id || !text) return false;
	const result = await todos.updateOne(
		{ _id, userId },
		{ $set: { text, updatedAt: new Date() } }
	);
	return result.matchedCount === 1;
}

// mark done / not done -> true if it worked
/**
 * @param {string} userId
 * @param {string} id
 * @param {boolean} done
 */
export async function setTodoDone(userId, id, done) {
	const _id = toObjectId(id);
	if (!_id) return false;
	const result = await todos.updateOne(
		{ _id, userId },
		{ $set: { done, updatedAt: new Date() } }
	);
	return result.matchedCount === 1;
}

// delete a done todo 
/**
 * @param {string} userId
 * @param {string} id
 */
export async function deleteDoneTodo(userId, id) {
	const _id = toObjectId(id);
	if (!_id) return false;
	const result = await todos.deleteOne({ _id, userId, done: true });
	return result.deletedCount === 1;
}

// change a todo's category 
/**
 * @param {string} userId
 * @param {string} id
 * @param {string | null} categoryId
 */
export async function setTodoCategory(userId, id, categoryId) {
	const _id = toObjectId(id);
	if (!_id) return false;

	let catId = null;
	if (categoryId) {
		catId = await ownedCategoryId(userId, categoryId);
		if (!catId) return false; // not this user's category
	}
	const result = await todos.updateOne(
		{ _id, userId },
		{ $set: { categoryId: catId, updatedAt: new Date() } }
	);
	return result.matchedCount === 1;
}

// CATEGORIES 

// checks the category belongs to this user -> its ObjectId, else null
/**
 * @param {string} userId
 * @param {string} categoryId
 */
async function ownedCategoryId(userId, categoryId) {
	const _id = toObjectId(categoryId);
	if (!_id) return null;
	const found = await categories.findOne({ _id, userId }, { projection: { _id: 1 } });
	return found ? found._id : null;
}

// user's categories A-Z
/** @param {string} userId */
export async function listCategories(userId) {
	await ensureIndexes();
	const docs = await categories.find({ userId }).sort({ name: 1 }).toArray();
	return docs.map(serializeCategory);
}

// one category -> null if bad id or not this user's
/**
 * @param {string} userId
 * @param {string} id
 */
export async function getCategory(userId, id) {
	const _id = toObjectId(id);
	if (!_id) return null;
	const doc = await categories.findOne({ _id, userId });
	return doc ? serializeCategory(doc) : null;
}

// new category -> null if name is empty or already exists
/**
 * @param {string} userId
 * @param {unknown} rawName
 */
export async function createCategory(userId, rawName) {
	const name = cleanText(rawName, MAX_CATEGORY_LENGTH);
	if (!name) return null;

	// same name check ignores case 
	const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const duplicate = await categories.findOne({
		userId,
		name: { $regex: `^${escaped}$`, $options: 'i' }
	});
	if (duplicate) return null;

	const result = await categories.insertOne({ userId, name, createdAt: new Date() });
	return result.insertedId.toString();
}

// delete category -> todos stay, they just lose the category
/**
 * @param {string} userId
 * @param {string} id
 */
export async function deleteCategory(userId, id) {
	const _id = toObjectId(id);
	if (!_id) return false;
	const result = await categories.deleteOne({ _id, userId });
	if (result.deletedCount === 0) return false;
	await todos.updateMany({ userId, categoryId: _id }, { $set: { categoryId: null } });
	return true;
}
