import type { StreamInfo } from '@/types/record_info'

function firstText(document: Document, selectors: string[]) {
  for (const selector of selectors) {
    for (const element of document.querySelectorAll(selector)) {
      const text = element.textContent?.trim()
      if (text) return text
    }
  }
}

/**
 * 스트리머 이름, 방송 제목을 추출합니다.
 *
 * @param document Document
 * @returns StreamInfo
 */
export const getStreamInfo = (document: Document): StreamInfo => {
  const streamerName =
    firstText(document, [
      "div[class^='_channel_'] span[class^='_text_']",
      "div[class^='_information_'] p[class^='_channel_'] > span > span[class^='_text_']",
      "[class^='video_information'] > [class^='name_ellipsis'] > [class^='name_text']",
      "[class^='live_information'] > [class^='name_ellipsis'] > [class^='name_text']",
    ]) ?? 'streamer'

  const streamTitle =
    firstText(document, [
      "div[class^='_details_'] h2[class^='_title_']",
      "div[class^='_information_'] p[class^='_title_']",
      "[class^='video_information_title']",
      "[class^='live_information_player_title']",
    ]) ?? 'title'

  return { streamerName, streamTitle }
}
