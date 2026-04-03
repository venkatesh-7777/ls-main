const apiA = [
    { id: 1, name: "Mechanical Keyboard", price: 150, instock: true },
    { id: 2, name: "Gaming Mouse", price: 800, instock: false }
];

const apiB = [
    { id: 1, name: "Mechanical Keyboard", price: 145, instock: true },
    { id: 3, name: "Monitor", price: 640, instock: true }
];

function getProducts(source="both",budget,tax=10){
    let products=[];
    if (source ==='A') products = apiA;
    else if (source ==='B') products = apiB;
    else products = [...apiA,...apiB];

    const map = new Map();
    products.forEach(p =>{
        if(!map.has(p.id) || p.price < map.get(p.id).price){
            map.set(p.id,p);
        }
    });
    return [...map.values()].filter(p => 
        p.price <= budget);

}

console.log(getProducts("both",300));
