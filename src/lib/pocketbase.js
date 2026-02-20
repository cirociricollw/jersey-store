import PocketBase from 'pocketbase';

const PB_URL = import.meta.env.VITE_PB_URL || 'http://127.0.0.1:8090';
const pb = new PocketBase(PB_URL);

function buildFileUrl(collectionId, recordId, filename) {
	if (!collectionId || !recordId || !filename) return '';
	return `${PB_URL.replace(/\/$/, '')}/api/files/${collectionId}/${recordId}/${filename}`;
}

export function getFileUrl(record, filenameField = 'photo') {
	if (!record) return '';
	const fileVal = record[filenameField];
	if (!fileVal) return '';
	const filename = Array.isArray(fileVal) ? fileVal[0] : fileVal;
	return buildFileUrl(record.collectionId || record.collection, record.id, filename);
}

export default pb;