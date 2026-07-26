// function counter(){
//     let n = 0;
//     return function(){
//         return ++n;
//     }
// }



// let count=counter();
// console.log(count()); 
// console.log(count()); 
// console.log(count()); 


// function counter(n){
//     let count = n;
//     return{
//         increment: ()=> ++count,
//         decrement: ()=> --count,
//         reset: ()=> (count = n)
//     }
// }

// let count = counter(5);
// console.log(count.increment()); 
// console.log(count.increment()); 
// console.log(count.increment()); 
// console.log(count.decrement()); 
// console.log(count.reset());


const calculate = (n)=>{
    let sum=0;
    for(let i=1;i<=n;i++){
        sum+=i;
    }
    return sum;
}

const memoize = (fn)=>{
    const cache = {}
    return function(...args){
        const n=args[0];
        if(n in cache){
            console.log('Fetching from cache');
            console.log(cache);
            return cache[n];
        }else{
            console.log('Calculating result');
            console.log(cache);
            const result = fn(n);
            cache[n] = result;
            return result;
        }
    }
}

const memoizedCalculate = memoize(calculate);

console.time()
console.log(memoizedCalculate(5));
console.timeEnd()
console.time()
console.log(memoizedCalculate(5));
console.timeEnd()