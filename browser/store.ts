import { DBSchema, openDB } from "idb";

const DB_NAME = "InboxDB";
const STORE_NAME = "images";

interface InboxDB extends DBSchema {
  [STORE_NAME]: {
    key: number;
    value: File;
  };
}

const getDB = () =>
  openDB<InboxDB>(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { autoIncrement: true });
      }
    },
  });

export const ImageStore = {
  // 複数のFileオブジェクトを一括保存する
  async saveAll(files: File[]) {
    const db = await getDB();
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.store;

    for (const file of files) {
      await store.put(file);
    }
    await tx.done;
  },

  // 保存されているすべてのFileオブジェクトを配列で取得する
  async getAll() {
    const db = await getDB();
    // すべてのデータを配列形式で取得（何もなければ空配列 [] が返る）
    return await db.getAll(STORE_NAME);
  },

  // ストア内をすべてクリアする
  async clear() {
    const db = await getDB();
    await db.clear(STORE_NAME);
  },
};
