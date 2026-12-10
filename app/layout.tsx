import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'LABCAST — 研究室のいまを、つなぐ。',description:'ゼミの文字起こしからニュースを選び、研究室のサイネージで動画を繰り返し上映。'};
export default function Layout({children}:{children:React.ReactNode}){return <html lang="ja"><body>{children}</body></html>}
