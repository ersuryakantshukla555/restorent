// Global data store for all food items by category
const foodData = {
    'Burgers': [
        { id: 1, name: 'Veg Burger', restaurant: 'Spice Hub', rating: 4.5, reviews: 120, price: 99, img: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=300&h=200' },
        { id: 2, name: 'Chicken Burger', restaurant: 'Burger Point', rating: 4.2, reviews: 86, price: 149, img: 'https://images.unsplash.com/photo-1606755962773-d324e9a13086?w=300&h=200' },
        { id: 3, name: 'Paneer Burger', restaurant: 'Spice Hub', rating: 4.6, reviews: 150, price: 129, img: 'https://images.unsplash.com/photo-1571115765669-fed57f088bf0?w=300&h=200' },
        { id: 4, name: 'Crispy Chicken Burger', restaurant: 'Burger Point', rating: 4.7, reviews: 200, price: 189, img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300&h=200' },
    ],
    'Pizza': [
        { id: 5, name: 'Margherita', restaurant: 'Pizza Palace', rating: 4.4, reviews: 180, price: 250, img: 'https://images.unsplash.com/photo-1548365328-8b849e6c7b74?w=300&h=200' },
        { id: 6, name: 'Pepperoni Pizza', restaurant: 'Dominos Style', rating: 4.5, reviews: 220, price: 320, img: 'https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?w=300&h=200' },
        { id: 7, name: 'Veggie Supreme', restaurant: 'Pizza Palace', rating: 4.3, reviews: 160, price: 280, img: 'https://images.unsplash.com/photo-1511551203524-9a44881eed46?w=300&h=200' },
        { id: 8, name: 'BBQ Chicken Pizza', restaurant: 'Dominos Style', rating: 4.6, reviews: 190, price: 350, img: 'https://images.unsplash.com/photo-1571115764595-644a242c3922?w=300&h=200' },
    ],
    'Indian': [
        { id: 9, name: 'Paneer Tikka', restaurant: 'Spice House', rating: 4.7, reviews: 240, price: 199, img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&h=200' },
        { id: 10, name: 'Butter Chicken', restaurant: 'Spice House', rating: 4.8, reviews: 300, price: 249, img: 'https://images.unsplash.com/photo-1565557623814-550d2c4ec217?w=300&h=200' },
        { id: 11, name: 'Chole Bhature', restaurant: 'Delhi Delights', rating: 4.5, reviews: 170, price: 120, img: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=300&h=200' },
        { id: 12, name: 'Biryani', restaurant: 'Spice House', rating: 4.6, reviews: 280, price: 180, img: 'https://images.unsplash.com/photo-1608849714233-567f548e6b51?w=300&h=200' },
    ],
    'Chinese': [
        { id: 13, name: 'Hakka Noodles', restaurant: 'Wok Express', rating: 4.4, reviews: 150, price: 130, img: 'https://images.unsplash.com/photo-1604908177522-4027f34ad7b0?w=300&h=200' },
        { id: 14, name: 'Schezwan Fried Rice', restaurant: 'Dragon Palace', rating: 4.5, reviews: 180, price: 140, img: 'https://images.unsplash.com/photo-1609501676725-7186f017a4b0?w=300&h=200' },
        { id: 15, name: 'Manchurian', restaurant: 'Wok Express', rating: 4.6, reviews: 190, price: 160, img: 'https://images.unsplash.com/photo-1585238341710-57b0e4beda77?w=300&h=200' },
        { id: 16, name: 'Spring Rolls', restaurant: 'Dragon Palace', rating: 4.3, reviews: 110, price: 99, img: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=300&h=200' },
    ],
    'South Indian': [
        { id: 17, name: 'Masala Dosa', restaurant: 'Dosa King', rating: 4.6, reviews: 200, price: 110, img: 'https://images.unsplash.com/photo-1631515243349-e0cb75fb8d3a?w=300&h=200' },
        { id: 18, name: 'Idli Sambar', restaurant: 'Dosa King', rating: 4.5, reviews: 160, price: 90, img: 'https://images.unsplash.com/photo-1668521471356-5a64bd3d68ff?w=300&h=200' },
        { id: 19, name: 'Uttapam', restaurant: 'South Express', rating: 4.4, reviews: 140, price: 100, img: 'https://images.unsplash.com/photo-1599599810694-b10d5d398aa5?w=300&h=200' },
        { id: 20, name: 'Vada', restaurant: 'Dosa King', rating: 4.7, reviews: 180, price: 70, img: 'https://images.unsplash.com/photo-1606901899123-abf5d25db76d?w=300&h=200' },
    ],
    'Fast Food': [
        { id: 21, name: 'Chicken Momos', restaurant: 'Momo Corner', rating: 4.5, reviews: 170, price: 100, img: 'https://images.unsplash.com/photo-1606755962773-d324e9a13086?w=300&h=200' },
        { id: 22, name: 'Hot Dog', restaurant: 'Quick Bites', rating: 4.3, reviews: 130, price: 80, img: 'https://images.unsplash.com/photo-1555939594-58d7cb561341?w=300&h=200' },
        { id: 23, name: 'Shawarma', restaurant: 'Street Eats', rating: 4.6, reviews: 190, price: 150, img: 'https://images.unsplash.com/photo-1565958011504-98d7cb26b91b?w=300&h=200' },
        { id: 24, name: 'Fried Chicken', restaurant: 'Crispy Fried', rating: 4.5, reviews: 150, price: 140, img: 'https://images.unsplash.com/photo-1599599810980-b344f270f0f8?w=300&h=200' },
    ],
    'Bakery': [
        { id: 25, name: 'Chocolate Cake', restaurant: 'Sweet Bakes', rating: 4.7, reviews: 210, price: 250, img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=300&h=200' },
        { id: 26, name: 'Croissant', restaurant: 'Bake House', rating: 4.4, reviews: 140, price: 80, img: 'https://images.unsplash.com/photo-1585080032651-bfc7b2d76831?w=300&h=200' },
        { id: 27, name: 'Brownie', restaurant: 'Sweet Bakes', rating: 4.6, reviews: 160, price: 100, img: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=300&h=200' },
        { id: 28, name: 'Bread Roll', restaurant: 'Bake House', rating: 4.3, reviews: 110, price: 50, img: 'https://images.unsplash.com/photo-1586985289688-cacf913bb194?w=300&h=200' },
    ]
};

// Get all items by category
function getItemsByCategory(category) {
    return foodData[category] || [];
}

// Get item by ID
function getItemById(id) {
    for (let category in foodData) {
        const item = foodData[category].find(item => item.id === parseInt(id));
        if (item) return item;
    }
    return null;
}
