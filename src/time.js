export function angles(date) {
  const seconds = date.getSeconds() + date.getMilliseconds() / 1000;
  const minutes = date.getMinutes() + seconds / 60;
  const hours = (date.getHours() % 12) + minutes / 60;
  return [hours / 12, minutes / 60, seconds / 60].map(
    (turns) => -2 * Math.PI * turns,
  );
}
