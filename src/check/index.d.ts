export type RuleId = 'no-native-elements' | 'no-component-classname-style' | 'no-deep-imports' | 'no-sl-css-overrides' | 'no-invalid-prop-value'
  | 'native-unknown-class' | 'native-own-class' | 'native-own-tag' | 'native-no-inline-style' | 'native-no-style-tag' | 'native-js-markup';

export interface Violation {
  /** Путь относительно проверяемой папки, через «/». */
  file: string;
  line: number;
  rule: RuleId;
  message: string;
}

export interface AllowedViolation extends Violation {
  reason: string;
}

export interface CheckResult {
  violations: Violation[];
  allowed: AllowedViolation[];
  warnings: string[];
  /** Файлы, которые не удалось разобрать: проверка не пройдена (CLI завершается с кодом 2). */
  errors: string[];
  /** Использованный файл исключений или null. */
  allowFile: string | null;
  /** Сколько файлов проверено. */
  files: number;
}

export interface CheckOptions {
  /** Путь к sloyka.allow.json; false отключает чтение; по умолчанию <dir>/sloyka.allow.json, если есть. */
  allowFile?: string | false;
}

export const RULE_IDS: RuleId[];
export function checkProject(dir: string, options?: CheckOptions): CheckResult;

/** Имя отчёта для разработчика Sloyka: sloyka-report.md. */
export const REPORT_FILE_NAME: string;
/** Метка в начале отчёта, по которой sloyka-check узнаёт свой файл. */
export const REPORT_MARK: string;
/** Текст отчёта для разработчика Sloyka (Markdown) по результату checkProject. */
export function buildReport(result: CheckResult, info: { project: string; sloyka: string; date: string }): string;
/** Пишет отчёт, если есть нарушения, исключения, ошибки или предупреждения; иначе удаляет свой прежний. Возвращает путь или null. */
export function writeReport(file: string, result: CheckResult, root: string): string | null;
