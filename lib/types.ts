export type Settings={brand:string,zalo:string,phone:string,logo:string,email:string}
export type Product={id:string,name:string,slug:string,description:string,price:number|null,image:string,categoryId:string,published:boolean,demo:boolean}
export type Article={id:string,title:string,slug:string,summary:string,content:string,image:string,published:boolean}
export type Part={id:string,name:string,description:string}
export type PublicData={settings:Settings,products:Product[],categories:{id:string,name:string}[],articles:Article[],parts:Part[],aiEnabled:boolean}
export type Message={id:string,sender:'VISITOR'|'BOT'|'SYSTEM'|'ADVISOR',text:string,createdAt:string}
export type Conversation={id:string,status:'BOT'|'WAITING'|'ACTIVE'|'CLOSED',intent:'LOW'|'MEDIUM'|'HIGH',summary:string,visitorName:string,advisorId:string|null,advisorName:string|null,updatedAt:string,showZalo:boolean,messages:Message[]}
