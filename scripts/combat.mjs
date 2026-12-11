export function actionPenalty(actions){return Math.min(0,3*(1-Math.trunc(actions)));}
export function physicalDamage(d,r){
 if(d<=r)return "stunned";
 if(d<=2*r)return "wounded";
 if(d<=3*r)return "incapacitated";
 return "mortal";
}
export function escalate(current,incoming){
 const order=["healthy","stunned","wounded","incapacitated","mortal","dead"];
 if(!order.includes(current)||!order.includes(incoming))throw Error("Invalid injury");
 if(current==="dead"||incoming==="dead")return "dead";
 if(incoming==="healthy")return current;
 if(incoming==="stunned")return order[Math.max(1,order.indexOf(current))];
 if(current==="mortal")return "dead";
 if(current==="incapacitated")return "mortal";
 if(current==="wounded"&&incoming==="wounded")return "incapacitated";
 return order[Math.max(order.indexOf(current),order.indexOf(incoming))];
}
export function mentalDamage(attack,grit,psyche){
 if(psyche<=0)throw Error("Psyche must be positive");
 const difference=attack-grit-psyche;
 return {difference,level:difference>=4*psyche?"severe":difference>=3*psyche?"traumatized":difference>=2*psyche?"shaken":difference>=psyche?"stunned":"none"};
}
export function vehicleDamage(d,r){
 return d<=r?"none":d<=2*r?"light":d<=3*r?"heavy":d<=4*r?"severe":"destroyed";
}
export function scalePools(a,b,damage,frame,armor=0){
 const scales=["character","vehicle","grand"];
 if(!scales.includes(a)||!scales.includes(b))throw Error("Invalid scale");
 const delta=scales.indexOf(a)-scales.indexOf(b);
 return {damage:damage*2**Math.max(0,delta),resistance:frame*2**Math.max(0,-delta)+armor};
}
