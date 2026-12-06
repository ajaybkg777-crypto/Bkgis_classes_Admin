export function rupeesToPaise(value){
  if(typeof value!=='string'||!/^\d+(?:\.\d{1,2})?$/.test(value))throw new Error('Enter a fee from INR 1 to INR 1,00,000 with at most two decimal places.');
  const [whole,fraction='']=value.split('.'),paise=Number(whole)*100+Number(fraction.padEnd(2,'0'));
  if(!Number.isSafeInteger(paise)||paise<100||paise>10000000)throw new Error('Registration fee must be between INR 1 and INR 1,00,000.');
  return paise;
}
