import mongoose from "mongoose";
import dotenv from "dotenv";
import Product from "../models/Product.js";

dotenv.config();

const categories = [
  { name: "Mobiles & Electronics", count: 200, brands: ["Samsung", "Apple", "Sony", "HP", "Dell", "Lenovo", "OnePlus", "Xiaomi"] },
  { name: "Fashion & Clothing", count: 180, brands: ["Puma", "Adidas", "Levis", "Zara", "Nike", "Roadster", "H&M"] },
  { name: "Home & Kitchen", count: 150, brands: ["Prestige", "Philips", "Bajaj", "Havells", "Wonderchef", "Milton"] },
  { name: "Beauty & Personal Care", count: 120, brands: ["Lakme", "Nivea", "Mamaearth", "Maybelline", "Minimalist", "Dove"] },
  { name: "Sports & Fitness", count: 100, brands: ["Nike", "Puma", "Yonex", "Cosco", "Boldfit", "Strauss"] },
  { name: "Footwear", count: 100, brands: ["Bata", "Nike", "Puma", "Adidas", "Campus", "Skechers"] },
  { name: "Accessories", count: 100, brands: ["Fossil", "Titan", "Casio", "Wildcraft", "Fastrack", "Skybags"] },
  { name: "Books & Stationery", count: 80, brands: ["Penguin", "Oxford", "Classmate", "Arihant", "Pearson"] },
  { name: "Gaming", count: 80, brands: ["Sony", "Microsoft", "Logitech", "Razer", "Corsair"] },
  { name: "Grocery & Lifestyle", count: 90, brands: ["Tata", "Amul", "Dove", "Surf Excel", "Himalaya", "Fortune"] }
];

const templates = {
  "Mobiles & Electronics": ["Smartphone", "Laptop", "Tablet", "Wireless Earbuds", "Bluetooth Speaker", "Smart Watch", "LED Television", "Keyboard", "Gaming Mouse", "Power Bank", "Monitor", "Webcam"],
  "Fashion & Clothing": ["Men T-Shirt", "Women Dress", "Jeans", "Casual Shirt", "Hoodie", "Jacket", "Kurta", "Track Pants", "Saree", "Sweatshirt"],
  "Home & Kitchen": ["Mixer Grinder", "Air Fryer", "Cookware Set", "Electric Kettle", "Bedsheet", "Table Lamp", "Storage Organizer", "Pressure Cooker", "Vacuum Cleaner"],
  "Beauty & Personal Care": ["Face Wash", "Moisturizer", "Sunscreen", "Shampoo", "Lipstick", "Perfume", "Hair Oil", "Body Lotion"],
  "Sports & Fitness": ["Cricket Bat", "Football", "Yoga Mat", "Dumbbell Set", "Gym Bag", "Skipping Rope", "Badminton Racket", "Cycling Helmet"],
  "Footwear": ["Running Shoes", "Sneakers", "Formal Shoes", "Sandals", "Sports Shoes", "Slippers"],
  "Accessories": ["Wrist Watch", "Backpack", "Sunglasses", "Wallet", "Handbag", "Belt", "Travel Bag"],
  "Books & Stationery": ["Programming Book", "Novel", "Notebook", "Exam Preparation Book", "Pen Set", "Drawing Kit"],
  "Gaming": ["Gaming Controller", "Gaming Keyboard", "Gaming Headset", "Gaming Chair", "Gaming Mouse", "Console Accessory"],
  "Grocery & Lifestyle": ["Coffee", "Green Tea", "Almonds", "Cooking Oil", "Cleaning Essentials", "Household Storage", "Breakfast Cereal"]
};

const adjectives = ["Premium", "Classic", "Modern", "Smart", "Advanced", "Professional", "Portable", "Wireless", "Digital", "Ultra"];
const products = [];

for (const category of categories) {
  for (let i = 0; i < category.count; i++) {
    const template = templates[category.name][i % templates[category.name].length];
    const adjective = adjectives[Math.floor(i / templates[category.name].length) % adjectives.length];
    const brand = category.brands[i % category.brands.length];
    const price = 299 + ((i * 173 + category.count) % 30000);
    const discount = 5 + (i % 56);
    const slug = `${category.name.replace(/\W/g, "")}-${i}`;
    products.push({
      name: `${brand} ${adjective} ${template} ${i + 1}`,
      description: `${brand} ${template} for everyday use. Demo catalogue description; verify specifications before purchase.`,
      brand, category: category.name, price,
      originalPrice: Math.round(price / (1 - discount / 100)), discount,
      image: `https://picsum.photos/seed/shopsphere-${slug}/640/640`,
      stock: 10 + (i % 100), rating: Number((3.5 + (i % 15) / 10).toFixed(1)),
      numReviews: (i * 7) % 500,
      tags: [category.name, brand, template], featured: i < 6
    });
  }
}

try {
  await mongoose.connect(process.env.MONGO_URI);
  await Product.deleteMany({});
  await Product.insertMany(products, { ordered: false });
  console.log(`Inserted ${products.length} demo products.`);
  await mongoose.disconnect();
} catch (error) {
  console.error("Seeding failed:", error.message);
  process.exit(1);
}
