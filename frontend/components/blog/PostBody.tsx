import type { ReactNode } from 'react'

const HEADING = /^#{1,6}\s+/
const BULLET = /^[-*•]\s+/

/**
 * A post's plain text as paragraphs, headings (a line starting with ##) and
 * lists (lines starting with -). React escapes the text, so nothing typed in
 * the portal can become HTML.
 */
export default function PostBody({ text }: { text: string }) {
  const blocks: ReactNode[] = []
  let paragraph: string[] = []
  let list: string[] = []

  const flush = () => {
    if (paragraph.length > 0) {
      blocks.push(<p key={blocks.length} className="m-0 whitespace-pre-line">{paragraph.join('\n')}</p>)
    }
    if (list.length > 0) {
      blocks.push(
        <ul key={blocks.length} className="m-0 grid list-disc gap-2 pl-6 marker:text-[#43791f]">
          {list.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>,
      )
    }
    paragraph = []
    list = []
  }

  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) flush()
    else if (HEADING.test(line)) {
      flush()
      blocks.push(<h2 key={blocks.length} className="m-0 mt-3 text-[1.35rem] font-bold leading-snug text-[#193174]">{line.replace(HEADING, '')}</h2>)
    } else if (BULLET.test(line)) {
      if (paragraph.length > 0) flush()
      list.push(line.replace(BULLET, ''))
    } else {
      if (list.length > 0) flush()
      paragraph.push(line)
    }
  }
  flush()

  return <div className="grid gap-5 break-words text-[1.05rem] leading-[1.8] text-[#193174]/80">{blocks}</div>
}
