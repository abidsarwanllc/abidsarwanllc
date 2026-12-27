import Website from '../website';
import {notFound} from 'next/navigation';
const titles:Record<string,string>={fleet:'Our Fleet',brokers:'Brokers & Shippers',privacy:'Privacy Policy',terms:'Terms & Conditions',about:'About Us',services:'Our Services',drivers:'Drivers & Owner Operators',safety:'Safety & Compliance',contact:'Contact & Get a Quote'};
export async function generateMetadata({params}:{params:Promise<{page:string}>}){const {page}=await params;return {title:`${titles[page]||'Page'} | ABID SARWAN LLC`}}
export default async function Page({params}:{params:Promise<{page:string}>}){const {page}=await params;if(!Object.hasOwn(titles,page))notFound();return <Website page={page}/>;}