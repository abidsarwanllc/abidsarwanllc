import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={icons:{icon:"/favicon.png"},title:"ABID SARWAN LLC | Transportation & Logistics | San Antonio, TX",description:"Professional transportation and logistics in San Antonio, Texas. Dry van, power only, OTR, expedited, team and drop & hook freight. Request a quote or apply for Class A CDL driving opportunities."};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}