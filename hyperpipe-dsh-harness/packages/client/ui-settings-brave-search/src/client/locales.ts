/** Locale bundles for the Brave Search settings page. */

import type { SettingsFormLabels } from '@deepseek-ai/dsh-client-ui-primitives/client'

/** Locale keys the page renders. */
export type BraveSearchSettingsLocaleKey =
  | 'title' | 'description' | 'apiKey' | 'apiKeyHint' | 'apiKeySet' | 'apiKeyUnset' | 'getKey'
  | 'unavailable' | 'readOnly' | 'saveFailed' | 'save' | 'saving'

/** English copy. */
export const en: Record<BraveSearchSettingsLocaleKey, string> = {
  title: 'Brave Search',
  description: 'Set the API key that Brave Search uses for web search requests.',
  apiKey: 'API key',
  apiKeyHint: 'Brave Search requests use this API key ({ref}); it is stored as a credential, never in configuration files.',
  apiKeySet: 'A key is configured.',
  apiKeyUnset: 'No key is configured.',
  getKey: 'Get a key at https://api-dashboard.search.brave.com/app/keys.',
  unavailable: 'This plugin is not loaded, so it cannot be configured right now.',
  readOnly: 'This deployment stores settings read-only.',
  saveFailed: 'The deployment did not accept these values; they were left for you to correct.',
  save: 'Save',
  saving: 'Saving…',
}

/** Simplified Chinese copy. */
export const zh: Record<BraveSearchSettingsLocaleKey, string> = {
  title: 'Brave 搜索',
  description: '设置 Brave 搜索发起网页搜索请求时使用的 API 密钥。',
  apiKey: 'API 密钥',
  apiKeyHint: 'Brave 搜索请求使用此 API 密钥（{ref}），它作为凭据存储，不写入配置文件。',
  apiKeySet: '已配置密钥。',
  apiKeyUnset: '未配置密钥。',
  getKey: '在 https://api-dashboard.search.brave.com/app/keys 获取密钥。',
  unavailable: '该插件当前未加载，暂时无法配置。',
  readOnly: '本部署的设置为只读。',
  saveFailed: '本部署没有接受这些值，已保留供你修改。',
  save: '保存',
  saving: '保存中…',
}

/**
 * The form frame's copy, read from this page's dictionary.
 * @param t - the page's locale reader.
 * @returns the labels the shared settings form renders.
 */
export function formLabels(t: (key: BraveSearchSettingsLocaleKey) => string): SettingsFormLabels {
  return { unavailable: t('unavailable'), readOnly: t('readOnly'), saveFailed: t('saveFailed'), save: t('save'), saving: t('saving') }
}

/** Japanese copy, checked against the English keys. */
export const ja = {
  'title': 'Brave 検索',
  'description': 'Brave 検索がウェブ検索リクエストで使用する API キーを設定します。',
  'apiKey': 'API キー',
  'apiKeyHint': 'Brave 検索のリクエストはこの API キー（{ref}）を使用します。キーは設定ファイルではなく認証情報として保存されます。',
  'apiKeySet': 'キーが設定されています。',
  'apiKeyUnset': 'キーが設定されていません。',
  'getKey': 'https://api-dashboard.search.brave.com/app/keys でキーを取得できます。',
  'unavailable': 'このプラグインは読み込まれていないため、現在設定できません。',
  'readOnly': 'このデプロイメントでは設定は読み取り専用で保存されます。',
  'saveFailed': 'デプロイがこれらの値を受け付けませんでした。修正のために残されています。',
  'save': '保存',
  'saving': '保存中…',
} satisfies Record<keyof typeof en, string>

/** Spanish dictionary, checked against the English keys. */
export const es = {
  title: 'Brave Search',
  description: 'Configure la clave de API que Brave Search usa para las solicitudes de búsqueda web.',
  apiKey: 'Clave de API',
  apiKeyHint: 'Brave Search usa esta clave de API ({ref}); se almacena como credencial, nunca en archivos de configuración.',
  apiKeySet: 'Se configura una clave.',
  apiKeyUnset: 'No hay ninguna clave configurada.',
  getKey: 'Obtenga una clave en https://api-dashboard.search.brave.com/app/keys.',
  unavailable: 'Este complemento no está cargado, por lo que no se puede configurar en este momento.',
  readOnly: 'Esta implementación almacena configuraciones de solo lectura.',
  saveFailed: 'El despliegue no aceptó estos valores; quedaron para que usted los corrigiera.',
  save: 'Guardar',
  saving: 'Guardando…',
} satisfies Record<keyof typeof en, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  title: 'Brave Search',
  description: 'Définissez la clé API que Brave Search utilise pour les requêtes de recherche web.',
  apiKey: 'Clé API',
  apiKeyHint: 'Brave Search utilise cette clé API ({ref}), stockée comme identifiant, jamais dans des fichiers de configuration.',
  apiKeySet: 'Une clé est configurée.',
  apiKeyUnset: "Aucune clé n'est configurée.",
  getKey: 'Obtenez une clé sur https://api-dashboard.search.brave.com/app/keys.',
  unavailable: "Ce plugin n'est pas chargé, il ne peut donc pas être configuré pour le moment.",
  readOnly: 'Ce déploiement stocke les paramètres en lecture seule.',
  saveFailed: "Le déploiement n'a pas accepté ces valeurs ; ils vous ont été laissés à corriger.",
  save: 'Enregistrer',
  saving: 'Sauvegarde…',
} satisfies Record<keyof typeof en, string>

/** German dictionary, checked against the English keys. */
export const de = {
  title: 'Brave Search',
  description: 'Legen Sie den API-Schlüssel fest, den Brave Search für Websuchanfragen verwendet.',
  apiKey: 'API-Schlüssel',
  apiKeyHint: 'Brave Search nutzt diesen API-Schlüssel ({ref}); er wird als Anmeldedaten gespeichert, nie in Konfigurationsdateien.',
  apiKeySet: 'Ein Schlüssel ist konfiguriert.',
  apiKeyUnset: 'Es ist kein Schlüssel konfiguriert.',
  getKey: 'Einen Schlüssel erhalten Sie unter https://api-dashboard.search.brave.com/app/keys.',
  unavailable: 'Dieses Plugin ist nicht geladen und kann daher derzeit nicht konfiguriert werden.',
  readOnly: 'Diese Bereitstellung speichert Einstellungen schreibgeschützt.',
  saveFailed: 'Die Bereitstellung hat diese Werte nicht akzeptiert. Sie mussten sie korrigieren.',
  save: 'Speichern',
  saving: 'Speichern…',
} satisfies Record<keyof typeof en, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  title: 'Brave Search',
  description: 'Задайте ключ API, который Brave Search использует для запросов веб-поиска.',
  apiKey: 'Ключ API',
  apiKeyHint: 'Brave Search использует этот ключ API ({ref}); он хранится как учётные данные, а не в файлах конфигурации.',
  apiKeySet: 'Ключ настроен.',
  apiKeyUnset: 'Ключ не настроен.',
  getKey: 'Получить ключ можно на https://api-dashboard.search.brave.com/app/keys.',
  unavailable: 'Этот плагин не загружен, поэтому его невозможно настроить прямо сейчас.',
  readOnly: 'В этом развертывании параметры сохраняются только для чтения.',
  saveFailed: 'Развертывание не приняло эти значения; их оставили вам на исправление.',
  save: 'Сохранить',
  saving: 'Сохранение…',
} satisfies Record<keyof typeof en, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  title: 'Brave Search',
  description: 'Defina a chave de API que o Brave Search usa nas solicitações de pesquisa na web.',
  apiKey: 'Chave de API',
  apiKeyHint: 'O Brave Search usa esta chave de API ({ref}); ela é armazenada como credencial, nunca em arquivos de configuração.',
  apiKeySet: 'Uma chave está configurada.',
  apiKeyUnset: 'Nenhuma chave está configurada.',
  getKey: 'Obtenha uma chave em https://api-dashboard.search.brave.com/app/keys.',
  unavailable: 'Este plugin não está carregado, portanto não pode ser configurado agora.',
  readOnly: 'Esta implantação armazena configurações somente leitura.',
  saveFailed: 'A implantação não aceitou esses valores; eles foram deixados para você corrigir.',
  save: 'Salvar',
  saving: 'Salvando…',
} satisfies Record<keyof typeof en, string>
