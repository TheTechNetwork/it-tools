export function getErrorMessageIfThrows(cb: () => unknown) {
  try {
    cb();
    return undefined;
  }
  catch (err) {
    if (typeof err === 'string') {
      return err;
    }

    if (err instanceof Error) {
      return err.message;
    }

    if (typeof err === 'object' && err !== null && 'message' in err) {
      return (err as { message: string }).message;
    }

    return 'An error as occurred.';
  }
}
