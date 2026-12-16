export const multipliers={5:.5,10:1,15:2,20:3,25:4,30:5};
export function frailins(n){if(!Number.isFinite(n)||n<0||!Number.isSafeInteger(Math.round(n*100))||Math.abs(n*100-Math.round(n*100))>1e-6)throw Error("Invalid currency amount");return Math.round(n*100);}
export function purchase(balance,price,quantity,multiplier=1){if(!Number.isSafeInteger(quantity)||quantity<1||quantity>999||![.5,1,2,3,4,5].includes(multiplier))throw Error("Invalid purchase");const cost=Math.ceil(frailins(price)*quantity*multiplier);if(cost>frailins(balance))throw Error("Insufficient funds");return {cost:cost/100,balance:(frailins(balance)-cost)/100};}

export function purchasedUnits(packages,units=1){if(!Number.isSafeInteger(packages)||packages<1||packages>999||!Number.isSafeInteger(units)||units<1||!Number.isSafeInteger(packages*units))throw Error("Invalid package quantity");return packages*units;}
