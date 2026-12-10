import {NextResponse,type NextRequest} from 'next/server';
import {createHash,timingSafeEqual} from 'node:crypto';
export function proxy(request:NextRequest){
 const password=process.env.LABCAST_PASSWORD;
 if(!password){if(process.env.VERCEL)return new NextResponse('Set LABCAST_PASSWORD in server environment variables.',{status:503});return NextResponse.next();}
 const header=request.headers.get('authorization')||'';
 let value='';try{if(header.startsWith('Basic '))value=Buffer.from(header.slice(6),'base64').toString('utf8')}catch{}
 const expected=`${process.env.LABCAST_USER||'lab'}:${password}`;
 if(timingSafeEqual(createHash('sha256').update(value).digest(),createHash('sha256').update(expected).digest()))return NextResponse.next();
 return new NextResponse('Sign in to LABCAST.',{status:401,headers:{'WWW-Authenticate':'Basic realm="LABCAST", charset="UTF-8"','Cache-Control':'no-store'}});
}
export const config={matcher:['/((?!_next/static|_next/image|favicon.ico).*)']};
