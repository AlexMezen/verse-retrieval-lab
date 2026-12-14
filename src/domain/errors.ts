export class UnknownVerseError extends Error {
  override readonly name = 'UnknownVerseError';

  constructor(readonly id: string) {
    super(`Unknown verse id: ${id}`);
  }
}

export class InvalidReferenceError extends Error {
  override readonly name = 'InvalidReferenceError';

  constructor(readonly reference: string) {
    super(`Cannot parse Bible reference: ${reference}`);
  }
}

export class MissingTextError extends Error {
  override readonly name = 'MissingTextError';

  constructor(
    readonly reference: string,
    readonly translation: string,
  ) {
    super(`No ${translation} text for reference: ${reference}`);
  }
}

export class InvalidDataError extends Error {
  override readonly name = 'InvalidDataError';
}

export class ModelMismatchError extends Error {
  override readonly name = 'ModelMismatchError';
}

export class InvalidConfigError extends Error {
  override readonly name = 'InvalidConfigError';
}
