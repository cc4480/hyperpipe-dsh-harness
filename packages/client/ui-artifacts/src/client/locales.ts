/** `artifacts` namespace dictionaries. */

/** The locale namespace this package owns. */
export const NS = 'artifacts'

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'type.label': '工件',
  'guide.title': '工件',
  'guide.description': '模型创建的文件，已为你保存。',
  'list.empty': '尚无保存内容。模型在聊天中创建或更改的文件会保存到这里。',
  'list.failed': '无法读取已保存的工件。',
  'list.loading': '正在读取已保存的工件…',
  'action.refresh': '刷新',
  'action.open': '打开 {name}',
  'meta.turn': '第 {turn} 轮',
} satisfies Record<string, string>

/** The artifacts namespace key union. */
export type ArtifactsKey = keyof typeof zh

/** English dictionary, checked complete against the zh key set. */
export const en = {
  'type.label': 'Artifacts',
  'guide.title': 'Artifacts',
  'guide.description': 'Files the model created, saved for you.',
  'list.empty': 'Nothing saved yet. Files the model creates or changes in a chat are saved here.',
  'list.failed': 'Could not read the saved artifacts.',
  'list.loading': 'Reading saved artifacts…',
  'action.refresh': 'Refresh',
  'action.open': 'Open {name}',
  'meta.turn': 'Turn {turn}',
} satisfies Record<keyof typeof zh, string>

/** Japanese dictionary, checked complete against the zh key set. */
export const ja = {
  'type.label': 'アーティファクト',
  'guide.title': 'アーティファクト',
  'guide.description': 'モデルが作成したファイルを保存しました。',
  'list.empty': 'まだ保存されていません。モデルがチャットで作成または変更したファイルがここに保存されます。',
  'list.failed': '保存されたアーティファクトを読み取れませんでした。',
  'list.loading': '保存されたアーティファクトを読み取り中…',
  'action.refresh': '更新',
  'action.open': '{name} を開く',
  'meta.turn': 'ターン {turn}',
} satisfies Record<keyof typeof zh, string>

/** Spanish dictionary, checked complete against the zh key set. */
export const es = {
  'type.label': 'Artefactos',
  'guide.title': 'Artefactos',
  'guide.description': 'Archivos que el modelo creó, guardados para ti.',
  'list.empty': 'Aún no hay nada guardado. Los archivos que el modelo crea o cambia en un chat se guardan aquí.',
  'list.failed': 'No se pudieron leer los artefactos guardados.',
  'list.loading': 'Leyendo artefactos guardados…',
  'action.refresh': 'Actualizar',
  'action.open': 'Abrir {name}',
  'meta.turn': 'Turno {turn}',
} satisfies Record<keyof typeof zh, string>

/** French dictionary, checked complete against the zh key set. */
export const fr = {
  'type.label': 'Artefacts',
  'guide.title': 'Artefacts',
  'guide.description': 'Fichiers créés par le modèle, enregistrés pour vous.',
  'list.empty': 'Rien d\u2019enregistré pour le moment. Les fichiers que le modèle crée ou modifie dans une discussion sont enregistrés ici.',
  'list.failed': 'Impossible de lire les artefacts enregistrés.',
  'list.loading': 'Lecture des artefacts enregistrés…',
  'action.refresh': 'Actualiser',
  'action.open': 'Ouvrir {name}',
  'meta.turn': 'Tour {turn}',
} satisfies Record<keyof typeof zh, string>

/** German dictionary, checked complete against the zh key set. */
export const de = {
  'type.label': 'Artefakte',
  'guide.title': 'Artefakte',
  'guide.description': 'Vom Modell erstellte Dateien, für dich gespeichert.',
  'list.empty': 'Noch nichts gespeichert. Dateien, die das Modell in einem Chat erstellt oder ändert, werden hier gespeichert.',
  'list.failed': 'Die gespeicherten Artefakte konnten nicht gelesen werden.',
  'list.loading': 'Gespeicherte Artefakte werden gelesen…',
  'action.refresh': 'Aktualisieren',
  'action.open': '{name} öffnen',
  'meta.turn': 'Runde {turn}',
} satisfies Record<keyof typeof zh, string>

/** Russian dictionary, checked complete against the zh key set. */
export const ru = {
  'type.label': 'Артефакты',
  'guide.title': 'Артефакты',
  'guide.description': 'Файлы, созданные моделью и сохранённые для вас.',
  'list.empty': 'Пока ничего не сохранено. Файлы, которые модель создаёт или изменяет в чате, сохраняются здесь.',
  'list.failed': 'Не удалось прочитать сохранённые артефакты.',
  'list.loading': 'Чтение сохранённых артефактов…',
  'action.refresh': 'Обновить',
  'action.open': 'Открыть {name}',
  'meta.turn': 'Ход {turn}',
} satisfies Record<keyof typeof zh, string>

/** Portuguese dictionary, checked complete against the zh key set. */
export const pt = {
  'type.label': 'Artefatos',
  'guide.title': 'Artefatos',
  'guide.description': 'Arquivos que o modelo criou, salvos para você.',
  'list.empty': 'Nada salvo ainda. Os arquivos que o modelo cria ou altera em um chat são salvos aqui.',
  'list.failed': 'Não foi possível ler os artefatos salvos.',
  'list.loading': 'Lendo artefatos salvos…',
  'action.refresh': 'Atualizar',
  'action.open': 'Abrir {name}',
  'meta.turn': 'Turno {turn}',
} satisfies Record<keyof typeof zh, string>
