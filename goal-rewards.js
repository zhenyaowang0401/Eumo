'use strict';
((root,factory)=>{
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.GoalRewards=api;
})(globalThis,()=>{
 const rule=Object.freeze({secondsPerStar:600,maxStars:2});
 const validId=id=>typeof id==='string'&&id.length>0&&id.length<=120;
 const eligible=entry=>!!entry&&!entry.demo&&!entry.coStudy&&!entry.sourceDevice&&
  ['study','work'].includes(entry.mode)&&typeof entry.task==='string'&&!!entry.task.trim()&&
  validId(entry.id)&&Number.isFinite(entry.seconds)&&entry.seconds>0;

 function receipts(...saves){
  const ids=new Set();
  for(const save of saves){
   if(Array.isArray(save?.goalReviewReceipts))for(const id of save.goalReviewReceipts){if(validId(id))ids.add(id);}
   if(Array.isArray(save?.history))for(const entry of save.history){
    if(eligible(entry)&&['matched','changed'].includes(entry.goalReview))ids.add(entry.id);
   }
  }
  return [...ids];
 }
 function pending(entry,settledIds){
  return entry?.goalReview==='pending'&&eligible(entry)&&!settledIds.includes(entry.id);
 }
 function amount(seconds){
  return Math.min(rule.maxStars,Math.floor(seconds/rule.secondsPerStar));
 }
 return {rule,eligible,receipts,pending,amount};
});
