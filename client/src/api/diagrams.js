export const DIAGRAM_REQUEST_TIMEOUT_MS = 15000;
export async function diagramRequest(path = '', options = {}) {
  const { signal, timeoutMs = DIAGRAM_REQUEST_TIMEOUT_MS, ...requestOptions } = options;
  const controller = new AbortController();
  let timedOut = false,
    response;
  const cancel = () => controller.abort();
  if (signal?.aborted) cancel();
  else signal?.addEventListener('abort', cancel, { once: true });
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    response = await fetch(`http://localhost:5000/api/diagrams${path}`, {
      ...requestOptions,
      signal: controller.signal,
      credentials: 'include',
      headers: { 'Content-Type': 'application/json', ...requestOptions.headers },
    });
    const data = await response.json();
    if (!response.ok) {
      const error = new Error(
        typeof data?.message === 'string' ? data.message : 'Не вдалося виконати запит.',
      );
      error.status = response.status;
      error.code = data?.code;
      throw error;
    }
    return data;
  } catch (error) {
    if (signal?.aborted) throw error;
    if (timedOut) {
      const failure = new Error(
        'Сервер не відповів протягом 15 секунд. Зміни залишилися в редакторі. Перед повторним створенням перевірте «Мої діаграми»: запит міг бути виконаний.',
      );
      failure.code = 'REQUEST_TIMEOUT';
      throw failure;
    }
    if (error.status !== undefined) throw error;
    const failure = new Error(
      response
        ? 'Сервер повернув некоректну відповідь. Зміни залишилися в редакторі. Спробуйте ще раз або збережіть JSON.'
        : 'Не вдалося підключитися до сервера. Зміни залишилися в редакторі. Спробуйте ще раз або збережіть JSON.',
    );
    failure.code = response ? 'INVALID_RESPONSE' : 'NETWORK_ERROR';
    throw failure;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', cancel);
  }
}

export const diagramTypeLabels = {
  CLASS: 'Діаграма класів',
  USE_CASE: 'Варіанти використання',
  SEQUENCE: 'Діаграма послідовності',
  ACTIVITY: 'Діаграма діяльності',
};
