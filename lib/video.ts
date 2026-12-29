/** Numéro d'une vidéo YouTube à partir de son lien, sinon undefined. */
export const youtubeId = (url: string) =>
  url.match(/^https:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1];
