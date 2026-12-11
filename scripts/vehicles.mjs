export function vehicleDefenses(frame,maneuver,scale="vehicle"){
 const stationary=(scale==="grand"?0:3)-Math.floor(frame/3);
 return {stationary,mobile:stationary+Math.floor(maneuver/3)};
}
export function resistance(frame,armor,driverSkill=0,evasive=false){
 return frame+armor+(evasive?driverSkill:0);
}
export function maneuverPool(driver,maneuver,automated=false,assist=0){
 return (automated?0:driver)+maneuver+assist*3;
}
export function pursuitPool(driver,speed,assist=0){return driver+speed+assist*3;}
export const repairDN={light:10,heavy:20,severe:30};
export const hitLocations=["drive","occupants","controls","weapon","armorFrame","catastrophic"];
export function componentPenalty(level){return ({none:0,light:3,heavy:6,severe:9})[level]??0;}
export function repairDifficulty(base,failed=0,jury=false){return Math.max(0,base-failed+(jury?5:0));}
