export const departments:Record<string,string>={info:'General Inquiries',dispatch:'Dispatch',safety:'Safety & Compliance',billing:'Billing',accounting:'Accounting',claims:'Claims'};
export const requests:Record<string,string>={packet:'Request Carrier Packet',insurance:'Request Certificate of Insurance',dispatch:'Contact Dispatch',status:'Request Load Status'};
export function recipient(kind:string,dept:string){
 const boxes:Record<string,string>={quote:'dispatch',application:'safety',packet:'info',insurance:'safety',dispatch:'dispatch',status:'dispatch',contact:Object.hasOwn(departments,dept)?dept:'info'};
 return boxes[kind]+'@abidsarwanllc.com'
}
