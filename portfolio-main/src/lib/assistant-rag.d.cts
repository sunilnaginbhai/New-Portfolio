export type Source = {label:string;url:string};
export type RetrievedChunk = {id:string;project:string|null;title:string;kind:string;text:string;url:string};
export function retrieve(query:string,currentProject?:string|null,previous?:string):{chunks:RetrievedChunk[];sources:Source[]};
export function referenceAnswer(query:string,project:string|null,previous?:string):{answer:string;mode:"reference";sources:Source[]};
