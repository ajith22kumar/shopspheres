"""
Django management command to seed ShopSphere with rich demo data.
Run: python manage.py seed_data
"""
from django.core.management.base import BaseCommand
from django.utils.text import slugify
from django.contrib.auth import get_user_model
from decimal import Decimal
import random

User = get_user_model()

CATEGORIES = [
    {'name': 'Electronics', 'slug': 'electronics', 'description': 'Gadgets, devices and tech accessories'},
    {'name': 'Smartphones', 'slug': 'smartphones', 'description': 'Latest mobile phones'},
    {'name': 'Laptops', 'slug': 'laptops', 'description': 'Notebooks and ultrabooks'},
    {'name': 'Audio', 'slug': 'audio', 'description': 'Headphones, speakers and earbuds'},
    {'name': 'Fashion', 'slug': 'fashion', 'description': 'Clothing and accessories'},
    {'name': "Men's Clothing", 'slug': 'mens-clothing', 'description': 'Fashion for men'},
    {'name': "Women's Clothing", 'slug': 'womens-clothing', 'description': 'Fashion for women'},
    {'name': 'Home & Kitchen', 'slug': 'home-kitchen', 'description': 'Everything for your home'},
    {'name': 'Books', 'slug': 'books', 'description': 'Fiction, non-fiction and more'},
    {'name': 'Sports & Fitness', 'slug': 'sports-fitness', 'description': 'Equipment and gear'},
    {'name': 'Beauty', 'slug': 'beauty', 'description': 'Skincare, makeup and personal care'},
    {'name': 'Toys', 'slug': 'toys', 'description': 'Toys and games for all ages'},
]

BRANDS = [
    {'name': 'Apple', 'slug': 'apple'},
    {'name': 'Samsung', 'slug': 'samsung'},
    {'name': 'Sony', 'slug': 'sony'},
    {'name': 'OnePlus', 'slug': 'oneplus'},
    {'name': 'Nike', 'slug': 'nike'},
    {'name': 'Adidas', 'slug': 'adidas'},
    {'name': 'Philips', 'slug': 'philips'},
    {'name': 'Boat', 'slug': 'boat'},
    {'name': 'Prestige', 'slug': 'prestige'},
    {'name': 'Levi\'s', 'slug': 'levis'},
    {'name': 'Lakme', 'slug': 'lakme'},
    {'name': 'Milton', 'slug': 'milton'},
    {'name': 'Wildcraft', 'slug': 'wildcraft'},
    {'name': 'Penguin Books', 'slug': 'penguin-books'},
    {'name': 'LEGO', 'slug': 'lego'},
]

PRODUCTS = [
    # Smartphones
    {
        'name': 'Samsung Galaxy S24 Ultra 5G',
        'category': 'smartphones',
        'brand': 'samsung',
        'price': 134999,
        'discount_price': 119999,
        'stock': 45,
        'is_featured': True,
        'short_description': '200MP camera, S Pen, Titanium frame, AI features',
        'description': 'The Samsung Galaxy S24 Ultra redefines what a smartphone can do. Featuring a groundbreaking 200MP camera with AI-powered photography, the integrated S Pen for ultimate productivity, a stunning 6.8-inch Dynamic AMOLED display, and the most powerful Snapdragon 8 Gen 3 chipset. The titanium frame offers premium durability while keeping it lightweight. With 12GB RAM and up to 1TB storage, this is truly the ultimate Android experience. 5000mAh battery with 45W fast charging ensures you never run out of power.',
        'rating': 4.8,
        'reviews': 2341,
    },
    {
        'name': 'Apple iPhone 15 Pro Max 256GB',
        'category': 'smartphones',
        'brand': 'apple',
        'price': 159900,
        'discount_price': 149900,
        'stock': 32,
        'is_featured': True,
        'short_description': 'Titanium design, A17 Pro chip, 48MP ProRAW camera',
        'description': 'The iPhone 15 Pro Max is the pinnacle of Apple engineering. The aerospace-grade titanium design is both lighter and stronger than ever. The A17 Pro chip delivers desktop-class GPU performance. The 48MP Main camera with second-generation 3D sensor-shift OIS and 5x Telephoto zoom lets you capture cinematic photos and ProRes 4K video. USB 3 speeds up to 20x faster transfer. Action Button for instant access to your favorite feature. Up to 29 hours video playback.',
        'rating': 4.9,
        'reviews': 3892,
    },
    {
        'name': 'OnePlus 12 5G 256GB',
        'category': 'smartphones',
        'brand': 'oneplus',
        'price': 64999,
        'discount_price': 59999,
        'stock': 78,
        'is_featured': False,
        'short_description': 'Snapdragon 8 Gen 3, Hasselblad camera, 100W SUPERVOOC charging',
        'description': 'OnePlus 12 brings flagship performance to a more accessible price point. Powered by Snapdragon 8 Gen 3 with 16GB LPDDR5X RAM and 256GB UFS 4.0 storage. The Hasselblad-tuned triple camera system with 50MP main sensor delivers professional-grade photography. The 6.82-inch 2K ProXDR display with 120Hz adaptive refresh rate makes every scroll buttery smooth. The 5400mAh battery with 100W SUPERVOOC charging goes from 0 to 100% in just 26 minutes.',
        'rating': 4.6,
        'reviews': 1876,
    },
    {
        'name': 'Samsung Galaxy A54 5G 128GB',
        'category': 'smartphones',
        'brand': 'samsung',
        'price': 38999,
        'discount_price': 34999,
        'stock': 120,
        'is_featured': False,
        'short_description': '50MP OIS camera, 5000mAh battery, IP67 water resistant',
        'description': 'The Galaxy A54 5G delivers a premium experience at a mid-range price. The 50MP main camera with Optical Image Stabilization captures stunning photos even in low light. 120Hz Super AMOLED display with Vision Booster technology ensures great visibility in bright sunlight. IP67 rated for dust and water resistance. 5000mAh battery with 25W fast charging. 6GB RAM with 128GB expandable storage. Samsung Knox security and 4 years of OS updates.',
        'rating': 4.4,
        'reviews': 987,
    },
    # Laptops
    {
        'name': 'Apple MacBook Air M2 8GB 256GB',
        'category': 'laptops',
        'brand': 'apple',
        'price': 114900,
        'discount_price': 104900,
        'stock': 28,
        'is_featured': True,
        'short_description': 'M2 chip, 13.6-inch Liquid Retina, 18-hour battery',
        'description': 'The completely redesigned MacBook Air with M2 chip is thinner, lighter, and faster than before. The fanless design stays silent even under heavy workloads. The 13.6-inch Liquid Retina display is 25% larger than before with 500 nits brightness and support for 1 billion colors. The M2 chip with 8-core CPU and 8-core GPU is up to 1.4x faster than M1. Unified memory architecture means 8GB RAM performs like 16GB in traditional laptops. All-day 18-hour battery life. MagSafe charging returns. Available in Midnight, Starlight, Space Gray, and Silver.',
        'rating': 4.9,
        'reviews': 4521,
    },
    {
        'name': 'Samsung Galaxy Book3 Pro 360',
        'category': 'laptops',
        'brand': 'samsung',
        'price': 149990,
        'discount_price': 134990,
        'stock': 15,
        'is_featured': False,
        'short_description': 'Intel Core i7, 16GB RAM, 13th Gen, AMOLED touchscreen',
        'description': 'The Galaxy Book3 Pro 360 is a premium 2-in-1 laptop with a stunning 13.3-inch Dynamic AMOLED touchscreen. Powered by 13th Gen Intel Core i7-1360P processor with 16GB LPDDR5 RAM and 512GB NVMe SSD. The 360-degree hinge allows laptop, tent, stand, and tablet modes. Galaxy ecosystem integration with Link to Windows, Second Screen, and Samsung DeX. Intel Evo certified for premium performance. Thunderbolt 4, USB-C, and full-size HDMI. 63Wh battery with 65W USB-C fast charging.',
        'rating': 4.5,
        'reviews': 634,
    },
    # Audio
    {
        'name': 'Sony WH-1000XM5 Wireless Headphones',
        'category': 'audio',
        'brand': 'sony',
        'price': 34990,
        'discount_price': 27990,
        'stock': 56,
        'is_featured': True,
        'short_description': 'Industry-leading noise cancellation, 30-hour battery, LDAC',
        'description': 'The WH-1000XM5 sets a new standard for noise cancellation. Two processors control 8 microphones to block out more noise than ever before. The new Integrated Processor V1 powers the Precise Voice Pickup Technology, ensuring crystal-clear calls even in noisy environments. LDAC audio codec transmits approximately 3x more data than standard Bluetooth for Hi-Res Audio quality. 30-hour battery life with quick charging (3 hours of playback from 3 minutes of charge). Multipoint connection to two devices simultaneously. Lightweight 250g design with ultra-soft ear cushions.',
        'rating': 4.8,
        'reviews': 3201,
    },
    {
        'name': 'boAt Airdopes 141 TWS Earbuds',
        'category': 'audio',
        'brand': 'boat',
        'price': 1999,
        'discount_price': 999,
        'stock': 450,
        'is_featured': False,
        'short_description': '42-hour playtime, BEAST mode gaming, IPX4 splash proof',
        'description': 'The boAt Airdopes 141 truly wireless earbuds offer exceptional value. 6mm dynamic drivers deliver punchy bass and clear highs. BEAST Mode with 60ms latency for lag-free gaming. 42-hour total playtime (6 hours per earbud + 36 from case). IPX4 splash and sweat resistant. Touch controls for music, calls, and voice assistant. Dedicated mic with Environmental Noise Cancellation for clear calls. BT v5.1 for stable connections. Lightweight 4.6g earbuds with ergonomic fit. Available in 10+ colors.',
        'rating': 4.2,
        'reviews': 15632,
    },
    {
        'name': 'Sony WF-1000XM5 True Wireless',
        'category': 'audio',
        'brand': 'sony',
        'price': 24990,
        'discount_price': 19990,
        'stock': 43,
        'is_featured': False,
        'short_description': 'Best-in-class noise cancellation, 8-hour battery, Hi-Res Audio',
        'description': 'Sony WF-1000XM5 are the smallest and lightest Sony noise-canceling earbuds ever. The new integrated V2 processor and QN2e chip deliver the best noise cancellation in any truly wireless earbuds. 8.4mm Dynamic Driver X with LDAC support for Hi-Res Audio Wireless. 8 hours battery life per charge, 24 hours total with case. Multipoint connection to two devices. IPX4 water resistance. Speak-to-Chat automatically pauses music when you start talking. Precise Voice Pickup Technology with 5 microphones per earbud.',
        'rating': 4.7,
        'reviews': 2109,
    },
    {
        'name': 'Philips SPA8000B/94 2.1 Multimedia Speaker',
        'category': 'audio',
        'brand': 'philips',
        'price': 5999,
        'discount_price': 4499,
        'stock': 89,
        'is_featured': False,
        'short_description': '40W RMS, Bluetooth 5.0, USB & AUX, LED lighting',
        'description': 'The Philips SPA8000B delivers 40W RMS total power with 2 satellite speakers and a powerful subwoofer for deep, rich bass. Bluetooth 5.0 for wireless music from up to 10 meters. USB and 3.5mm AUX inputs for wired connectivity. Built-in FM radio. LED under-lighting creates immersive ambiance. Independent bass and treble controls. Remote control included. Ideal for computers, TVs, and home entertainment systems.',
        'rating': 4.3,
        'reviews': 876,
    },
    # Fashion - Men
    {
        'name': "Levi's 511 Slim Fit Jeans Dark Blue",
        'category': 'mens-clothing',
        'brand': 'levis',
        'price': 3999,
        'discount_price': 2799,
        'stock': 200,
        'is_featured': False,
        'short_description': 'Slim through seat & thigh, sits below waist, stretch denim',
        'description': "Levi's 511 Slim Fit jeans are the ideal slim fit — not too baggy, not too skinny. Made from advanced stretch denim that moves with you throughout the day. Sits below the waist and fits slim through the seat and thigh. The fabric is a blend of 98% cotton and 2% elastane for comfort and flexibility. Signature Levi's branding with 5-pocket styling. Machine washable. Available in waist sizes 28-40 and lengths 30-34. The dark wash makes them versatile enough for both casual and semi-formal occasions.",
        'rating': 4.5,
        'reviews': 2341,
    },
    {
        'name': 'Nike Dri-FIT Men\'s Running T-Shirt',
        'category': 'mens-clothing',
        'brand': 'nike',
        'price': 1999,
        'discount_price': 1499,
        'stock': 350,
        'is_featured': False,
        'short_description': 'Sweat-wicking, lightweight fabric, reflective details',
        'description': "Nike Dri-FIT technology moves sweat away from your body and helps it evaporate quickly — so you stay dry and comfortable. The lightweight, breathable fabric feels soft against your skin. Reflective elements help keep you visible in low light. Relaxed fit for comfortable all-day wear. Made from 100% recycled polyester as part of Nike's Move to Zero initiative. Available in sizes XS to 2XL in multiple colors. Machine wash cold, tumble dry low.",
        'rating': 4.6,
        'reviews': 1876,
    },
    {
        'name': 'Adidas Originals Track Pants',
        'category': 'mens-clothing',
        'brand': 'adidas',
        'price': 2999,
        'discount_price': 2399,
        'stock': 180,
        'is_featured': False,
        'short_description': 'Classic 3-stripe design, moisture-wicking, elastic waistband',
        'description': 'These Adidas Originals Track Pants bring back the classic athletic look with modern comfort. The iconic 3-stripe design down the legs is instantly recognizable. Made from moisture-wicking tricot fabric that keeps you dry during workouts. Elastic waistband with adjustable drawcord. Side pockets and back pocket with snap closure. Tapered leg with ankle zip for easy on/off. Suitable for gym, running, and casual wear. 100% recycled polyester.',
        'rating': 4.4,
        'reviews': 987,
    },
    # Fashion - Women
    {
        'name': 'Adidas Women\'s Ultraboost 22 Running Shoes',
        'category': 'womens-clothing',
        'brand': 'adidas',
        'price': 17999,
        'discount_price': 13999,
        'stock': 65,
        'is_featured': True,
        'short_description': 'BOOST cushioning, Primeknit+ upper, Linear Energy Push system',
        'description': 'The Ultraboost 22 for women is engineered for female-specific performance with a softer heel, altered midsole geometry, and a redesigned TORSION SYSTEM. BOOST midsole technology returns up to 20% more energy with every step. Primeknit+ adaptive upper moves with your foot. Linear Energy Push outsole system creates forward momentum. Available in multiple colorways, all using at least 50% recycled content. Drop-in midsole for easy removal and replacement. 10mm heel-to-toe drop.',
        'rating': 4.7,
        'reviews': 1543,
    },
    # Home & Kitchen
    {
        'name': 'Prestige Iris 750W Mixer Grinder 3 Jars',
        'category': 'home-kitchen',
        'brand': 'prestige',
        'price': 3495,
        'discount_price': 2799,
        'stock': 234,
        'is_featured': False,
        'short_description': '750W motor, 3 stainless steel jars, 5-year warranty',
        'description': 'The Prestige Iris mixer grinder features a powerful 750W motor for efficient grinding, blending, and mixing. Comes with 3 stainless steel jars: 1.5L liquidizing jar, 1L dry grinding jar, and 0.4L chutney jar. Advanced ABS body with anti-slip base ensures stability during operation. Speed control with 3 speed settings plus pulse function. Induction motor for quiet operation and long life. Safety interlock device prevents operation without proper jar fitting. 5-year warranty on motor, 2-year product warranty. ISI marked and BIS certified.',
        'rating': 4.4,
        'reviews': 3456,
    },
    {
        'name': 'Milton Thermosteel 1000ml Water Bottle',
        'category': 'home-kitchen',
        'brand': 'milton',
        'price': 999,
        'discount_price': 699,
        'stock': 567,
        'is_featured': False,
        'short_description': 'Keeps hot 24hr, cold 48hr, 304 food-grade stainless steel',
        'description': 'Milton Thermosteel bottles use double-wall vacuum insulation to keep beverages hot for 24 hours and cold for 48 hours. Made from 304 food-grade stainless steel that does not impart any taste or odor. BPA-free lid with easy-grip design. Wide mouth for ice cubes and easy cleaning. Leak-proof and drip-proof design. Available in multiple colors and finishes. Ideal for office, gym, travel, and outdoor activities. 1000ml capacity. Dimensions: 8.5cm diameter × 30cm height.',
        'rating': 4.6,
        'reviews': 8934,
    },
    {
        'name': 'Philips Air Fryer HD9252/90 1400W',
        'category': 'home-kitchen',
        'brand': 'philips',
        'price': 10995,
        'discount_price': 7999,
        'stock': 78,
        'is_featured': True,
        'short_description': 'Rapid Air technology, 4.1L, up to 90% less fat, digital display',
        'description': 'The Philips Essential Air Fryer uses Rapid Air technology to circulate hot air at high speed, allowing you to fry, bake, grill, and roast with up to 90% less fat than traditional frying. 4.1L family-sized capacity. 13 cooking presets on the digital touch display for perfect results every time. Quick Clean basket with non-stick coating is dishwasher safe. Smart Sensing technology automatically adjusts time and temperature. Compact design takes minimal counter space. Includes a recipe booklet with 150+ recipes.',
        'rating': 4.5,
        'reviews': 2109,
    },
    {
        'name': 'Prestige Electric Kettle PKOSS 1.8L',
        'category': 'home-kitchen',
        'brand': 'prestige',
        'price': 1295,
        'discount_price': 999,
        'stock': 340,
        'is_featured': False,
        'short_description': '1500W rapid boil, auto shut-off, dry boil protection',
        'description': 'The Prestige PKOSS electric kettle boils 1.8 liters of water in just 4-5 minutes with its 1500W heating element. Food-grade stainless steel interior with no plastic contact for pure taste. Concealed heating element for easy cleaning. Automatic shut-off when water reaches boiling point. Dry boil protection prevents damage if operated without water. 360-degree swivel base for left and right hand use. Cord storage in base for neat countertop. Water level window with min/max indicators. ISI certified.',
        'rating': 4.3,
        'reviews': 5672,
    },
    # Books
    {
        'name': 'Atomic Habits by James Clear',
        'category': 'books',
        'brand': 'penguin-books',
        'price': 599,
        'discount_price': 399,
        'stock': 890,
        'is_featured': True,
        'short_description': 'Build good habits, break bad ones — #1 NYT bestseller',
        'description': "Atomic Habits is the most comprehensive guide on how to change your habits and get 1% better every day. James Clear draws on the most proven ideas from biology, psychology, and neuroscience to create an easy-to-understand guide for making good habits inevitable and bad habits impossible. Along the way, readers will be inspired and entertained with true stories from Olympic gold medalists, award-winning artists, business leaders, life-saving physicians, and star comedians who have used the science of small habits to master their craft and vault to the top of their field. The book is #1 New York Times bestseller with over 10 million copies sold worldwide. Paperback, 320 pages.",
        'rating': 4.9,
        'reviews': 45678,
    },
    {
        'name': 'The Psychology of Money by Morgan Housel',
        'category': 'books',
        'brand': 'penguin-books',
        'price': 499,
        'discount_price': 349,
        'stock': 654,
        'is_featured': False,
        'short_description': '19 timeless lessons on wealth, greed, and happiness',
        'description': 'Doing well with money has a little to do with how smart you are and a lot to do with how you behave. Morgan Housel shares 19 short stories exploring the strange ways people think about money and teaches you how to make better sense of one of life\'s most important topics. Housel presents key ideas about finance and business—human behavior, psychology, and emotion—in a concise and compelling manner. The book became a bestseller within weeks of publication. Whether you are thinking about your own finances or trying to understand the global economy, The Psychology of Money has something to offer. Paperback, 256 pages.',
        'rating': 4.8,
        'reviews': 23456,
    },
    {
        'name': 'Rich Dad Poor Dad by Robert Kiyosaki',
        'category': 'books',
        'brand': 'penguin-books',
        'price': 450,
        'discount_price': 299,
        'stock': 720,
        'is_featured': False,
        'short_description': 'Personal finance classic, 30M+ copies sold worldwide',
        'description': "Rich Dad Poor Dad is Robert Kiyosaki's story of growing up with two dads — his real father and the father of his best friend, his 'rich dad' — and the ways in which both men shaped his thoughts about money and investing. The book explodes the myth that you need to earn a high income to be rich and challenges the belief that your house is an asset. Learn why financial intelligence is more important than IQ when it comes to achieving prosperity. The book advocates the importance of financial literacy, financial independence through investing in assets, real estate investing, starting and owning businesses, as well as increasing one's financial intelligence. Over 32 million copies sold in 51 languages in more than 109 countries.",
        'rating': 4.6,
        'reviews': 34521,
    },
    # Sports
    {
        'name': 'Wildcraft 45L Trekking Backpack',
        'category': 'sports-fitness',
        'brand': 'wildcraft',
        'price': 4999,
        'discount_price': 3499,
        'stock': 145,
        'is_featured': False,
        'short_description': 'Rain cover included, hydration sleeve, ergonomic back panel',
        'description': 'The Wildcraft 45L trekking backpack is designed for multi-day hiking and camping adventures. The anatomically contoured back panel with S-curve spine relief and padded shoulder straps distribute weight comfortably. Integrated rain cover protects your gear in unexpected showers. Hydration sleeve with tube routing ports for hands-free hydration. Large main compartment with internal organizer, front pocket, and two side mesh pockets for water bottles. Load transfer hip belt distributes weight to hips. Sternum strap with emergency whistle. Capacity: 45 liters. Weight: 1.2 kg.',
        'rating': 4.4,
        'reviews': 876,
    },
    {
        'name': 'Nike Air Zoom Pegasus 40 Running Shoes',
        'category': 'sports-fitness',
        'brand': 'nike',
        'price': 10795,
        'discount_price': 8999,
        'stock': 98,
        'is_featured': True,
        'short_description': 'Zoom Air unit, React foam, engineered mesh upper',
        'description': 'The Nike Air Zoom Pegasus 40 is a versatile daily trainer built for speed and comfort. The forefoot Zoom Air unit returns energy with every stride. React foam midsole is lightweight yet responsive. Engineered mesh upper with targeted support pods provides breathability exactly where you need it. The rubber outsole pattern features flex grooves that move with your foot for a more natural stride. Waffle traction pattern delivers grip on multiple surfaces. Stack height: 36mm heel, 26mm forefoot. 10mm drop. Available in men\'s and women\'s sizes.',
        'rating': 4.7,
        'reviews': 2341,
    },
    # Beauty
    {
        'name': 'Lakme 9 to 5 Primer + Matte Lipstick',
        'category': 'beauty',
        'brand': 'lakme',
        'price': 699,
        'discount_price': 559,
        'stock': 430,
        'is_featured': False,
        'short_description': 'Long-lasting matte finish, primer-infused, 16-hour wear',
        'description': "Lakme 9 to 5 Primer + Matte Lipstick is India's first primer-infused lipstick for intense color and matte finish all day long. The unique primer formula creates a smooth base and locks in color for up to 16 hours. Highly pigmented with a full matte finish. Moisturizing formula prevents dry lips. Available in 32 shades from nudes to bold reds and pinks. Dermatologist tested and cruelty free. Contains Vitamin E for lip nourishment. Suitable for all skin tones. Net weight: 3.6g.",
        'rating': 4.3,
        'reviews': 12456,
    },
    {
        'name': 'Lakme Absolute Mousse Foundation SPF 8',
        'category': 'beauty',
        'brand': 'lakme',
        'price': 625,
        'discount_price': 499,
        'stock': 320,
        'is_featured': False,
        'short_description': 'Lightweight whipped texture, full coverage, 16-hour stay',
        'description': 'Lakmé Absolute Mousse Foundation is formulated with a revolutionary whipped texture that gives skin a lightweight, second-skin feel while providing full coverage. SPF 8 protects against sun damage. Available in 10 shades across warm and cool undertones. The matte-satin finish controls shine while keeping skin looking fresh. Long-lasting formula stays put for 16 hours. Oil-free and non-comedogenic — suitable for all skin types. Dermatologist tested. Apply with fingertips or a beauty sponge for best results. Net quantity: 29ml.',
        'rating': 4.2,
        'reviews': 8934,
    },
    # Toys
    {
        'name': 'LEGO City Police Station 60316',
        'category': 'toys',
        'brand': 'lego',
        'price': 9999,
        'discount_price': 7999,
        'stock': 67,
        'is_featured': False,
        'short_description': '668 pieces, 5 minifigures, ages 6+, includes police car',
        'description': "The LEGO City Police Station (60316) building kit puts kids at the center of action-packed police stories. The detailed station features a jail with escape hatch, a detective's office with evidence board, parking garage, and a watch tower. Includes 5 minifigures: 2 police officers, 1 detective, 1 crook, and 1 firefighter. Comes with police car, motorcycle, and a firetruck too. Great for solo play or cooperative building. Helps develop creativity, fine motor skills, and problem-solving abilities. Compatible with all LEGO sets. 668 pieces. Ages 6 and up.",
        'rating': 4.8,
        'reviews': 2341,
    },
    {
        'name': 'LEGO Technic Ferrari Daytona SP3 42143',
        'category': 'toys',
        'brand': 'lego',
        'price': 46999,
        'discount_price': 39999,
        'stock': 23,
        'is_featured': True,
        'short_description': '3778 pieces, authentic V12 engine, opening doors, adults',
        'description': 'The LEGO Technic Ferrari Daytona SP3 is a stunning build for adult Ferrari fans. 3778 pieces recreate the iconic hypercar in exceptional detail. Authentic V12 engine with moving pistons, opening butterfly doors, detailed cockpit with steering wheel, and working paddle shifters. Collectible display model with a plaque and info on the car. Part of LEGO\'s Icons collection for adult builders. Dimensions: 14cm height × 56cm length × 26cm width when complete. Includes digital building instructions via LEGO app with zoom and rotate features. Ages 18+.',
        'rating': 4.9,
        'reviews': 987,
    },
    # More Electronics
    {
        'name': 'Samsung 55-inch 4K QLED Smart TV QN55Q80C',
        'category': 'electronics',
        'brand': 'samsung',
        'price': 109990,
        'discount_price': 89990,
        'stock': 22,
        'is_featured': True,
        'short_description': 'Quantum Dot, 4K, Tizen OS, Dolby Atmos, HDR10+',
        'description': 'The Samsung Q80C QLED TV delivers brilliant 4K picture quality powered by Quantum Dot technology. Quantum HDR 12X with 1500 nit peak brightness brings out details in both bright and dark scenes. Direct Full Array backlighting and Object Tracking Sound+ synchronizes audio movement with the action on screen. Tizen Smart TV platform provides access to Netflix, Prime Video, Disney+, and 200+ apps. Motion Xcelerator Turbo+ enables 4K gaming at 120fps. Game Mode with Auto Low Latency Mode and FreeSync Premium Pro for responsive, tear-free gaming. Bixby, Alexa, and Google Assistant built-in.',
        'rating': 4.6,
        'reviews': 1234,
    },
    {
        'name': 'Sony Alpha a7 III Mirrorless Camera Body',
        'category': 'electronics',
        'brand': 'sony',
        'price': 189990,
        'discount_price': 169990,
        'stock': 14,
        'is_featured': False,
        'short_description': '24.2MP full-frame BSI CMOS, 693-point AF, 4K video',
        'description': 'The Sony Alpha a7 III is a full-frame mirrorless camera that balances high image quality with outstanding speed and sensitivity. The 24.2MP back-illuminated Exmor R BSI CMOS sensor delivers superb image quality with high sensitivity (ISO 100-51200, expandable to 50-204800). 693-point Fast Hybrid AF with real-time tracking and Eye AF covers 93% of the image. Continuous shooting at up to 10fps with full AF/AE tracking. 4K HDR video with full pixel readout without pixel binning for crisp cinematic footage. 5-axis SteadyShot INSIDE image stabilization compensates for camera shake. Dual SD card slots. 710 shot battery life.',
        'rating': 4.9,
        'reviews': 3456,
    },
    {
        'name': 'Philips Hue Starter Kit 3 White Bulbs + Bridge',
        'category': 'electronics',
        'brand': 'philips',
        'price': 8999,
        'discount_price': 6999,
        'stock': 87,
        'is_featured': False,
        'short_description': 'Smart LED, voice control, 16M colors, schedules & scenes',
        'description': 'Transform your home lighting with the Philips Hue Starter Kit. Includes 3 white and color ambiance A19 LED bulbs (60W equivalent, 800 lumen each) and Hue Bridge for local control. Control via Hue app to set scenes, schedules, and timers. Works with Alexa, Google Assistant, and Apple HomeKit for voice control. 16 million colors and shades of white from warm candlelight (2000K) to cool daylight (6500K). Sync with music, movies, and games for immersive entertainment. Energy efficient — uses 9W per bulb. Up to 25,000 hours bulb life. Easy E27 installation.',
        'rating': 4.5,
        'reviews': 2109,
    },
    # More home
    {
        'name': 'Milton Carvel 1000 Casserole Set of 3',
        'category': 'home-kitchen',
        'brand': 'milton',
        'price': 1299,
        'discount_price': 999,
        'stock': 340,
        'is_featured': False,
        'short_description': 'Double-wall insulation, keeps food hot 6+ hours, inner steel',
        'description': 'The Milton Carvel Casserole Set comes with 3 sizes: 500ml, 750ml, and 1000ml. Double-wall vacuum insulation with inner stainless steel body keeps food hot for 6+ hours and cold for 12+ hours. BPA-free airtight lids prevent spills and lock in freshness. The durable outer body is made from food-grade polypropylene. Suitable for roti, rice, curries, and desserts. Dishwasher safe outer body; hand wash inner container. Nesting design for compact storage. Ideal for lunchboxes, picnics, and everyday use.',
        'rating': 4.4,
        'reviews': 6789,
    },
    {
        'name': 'Prestige Svachh PCWB 5-Litre Pressure Cooker',
        'category': 'home-kitchen',
        'brand': 'prestige',
        'price': 2295,
        'discount_price': 1899,
        'stock': 256,
        'is_featured': False,
        'short_description': 'Induction compatible, vent tube, 5-year warranty, ISI mark',
        'description': 'Prestige Svachh pressure cooker features innovative lid to collect the starchy overflows making cooking cleaner and safer. The 5-litre capacity is perfect for families of 4-6 members. Made from food-grade virgin aluminum alloy with a hard anodized finish for durability. Compatible with all cooking surfaces including induction. Multi-vent weight release valve for safe pressure release. Gasket release system as additional safety. Bakelite handles stay cool during cooking. Comes with 1 gasket and 1 safety valve. ISI marked. 5-year warranty.',
        'rating': 4.5,
        'reviews': 9876,
    },
    # More sports
    {
        'name': 'Adidas Predator Accuracy+ Soccer Cleats',
        'category': 'sports-fitness',
        'brand': 'adidas',
        'price': 14999,
        'discount_price': 11999,
        'stock': 56,
        'is_featured': False,
        'short_description': 'Control Frame, hybrid stud configuration, laceless',
        'description': 'The Adidas Predator Accuracy+ delivers precise ball control with its innovative Control Frame technology. Grippy rubber spines cover the upper for enhanced touch and control. The laceless design creates a clean striking surface for maximum power transfer. Hybrid stud configuration with conical and bladed studs for traction on firm ground. Stabilizing heel for support and energy return. PRIMEKNIT+ sock-like upper adapts to your foot shape. Outsole made from at least 50% recycled content. Available in multiple colorways.',
        'rating': 4.6,
        'reviews': 543,
    },
    {
        'name': 'Nike Metcon 8 Training Shoes',
        'category': 'sports-fitness',
        'brand': 'nike',
        'price': 12995,
        'discount_price': 10999,
        'stock': 73,
        'is_featured': False,
        'short_description': 'Wide flat heel, rope wrap, dual-density foam for HIIT',
        'description': 'Nike Metcon 8 is purpose-built for cross-training, HIIT, and weightlifting. The wide, flat heel provides a stable base for heavy lifts. Rope wrap around the forefoot protects against wear from rope climbs. Dual-density foam — firmer under the heel for stability, softer in the forefoot for impact protection during box jumps. ReactX foam midsole adds cushion for runs and jumps. Flywire cables lock down your midfoot during lateral movements. Sticky outsole provides grip on smooth floors. Flexible forefoot enables natural toe splay during squats.',
        'rating': 4.7,
        'reviews': 1234,
    },
    # More beauty
    {
        'name': 'Lakme Sun Expert SPF 50 PA+++ Sunscreen',
        'category': 'beauty',
        'brand': 'lakme',
        'price': 349,
        'discount_price': 279,
        'stock': 560,
        'is_featured': False,
        'short_description': 'Broad spectrum, lightweight gel, non-greasy, 100ml',
        'description': 'Lakmé Sun Expert SPF 50 PA+++ Ultra Matte Lotion offers broad spectrum protection against both UVA and UVB rays. The advanced UV filters shield skin from sun damage, tanning, and premature aging. Lightweight water-gel texture absorbs quickly without leaving any white cast or greasy residue. Non-comedogenic formula suitable for oily and combination skin. PA+++ rating ensures excellent protection against UVA rays. Enriched with Vitamin E for antioxidant protection. Can be worn under makeup. Dermatologist tested. 100ml pack. Apply generously 15 minutes before sun exposure, reapply every 2 hours.',
        'rating': 4.3,
        'reviews': 23456,
    },
    # More books
    {
        'name': 'Zero to One by Peter Thiel',
        'category': 'books',
        'brand': 'penguin-books',
        'price': 499,
        'discount_price': 349,
        'stock': 430,
        'is_featured': False,
        'short_description': 'Notes on startups, or how to build the future',
        'description': 'The great secret of our time is that there are still uncharted frontiers to explore and new inventions to create. In Zero to One, legendary entrepreneur and investor Peter Thiel shows how we can find singular ways to create those new things. Thiel begins with the contrarian premise that we live in an age of technological stagnation, even if we're too distracted by shiny mobile devices to notice. Information technology has improved rapidly, but there is no reason why progress should be limited to computers or Silicon Valley. Paperback, 224 pages. A must-read for entrepreneurs, investors, and anyone interested in the future.',
        'rating': 4.5,
        'reviews': 15678,
    },
    {
        'name': 'Think and Grow Rich by Napoleon Hill',
        'category': 'books',
        'brand': 'penguin-books',
        'price': 350,
        'discount_price': 249,
        'stock': 780,
        'is_featured': False,
        'short_description': 'The landmark bestseller on personal achievement',
        'description': 'For the first time in 1937, Napoleon Hill shared the secrets of the super-successful — secrets he had spent 25 years distilling from interviews with more than 500 of the most successful people of the time, including Henry Ford, Thomas Edison, and Andrew Carnegie. This updated edition includes the original text of the 13 steps to riches along with annotations explaining how each principle applies in today\'s world. More than 100 million copies sold worldwide, making it one of the top-selling books of all time. Paperback, 288 pages.',
        'rating': 4.5,
        'reviews': 56789,
    },
]


class Command(BaseCommand):
    help = 'Seed database with demo data including 35+ products'

    def handle(self, *args, **kwargs):
        from products.models import Category, Brand, Product, ProductImage
        from accounts.models import SellerProfile

        self.stdout.write('Creating admin user...')
        admin, _ = User.objects.get_or_create(
            email='admin@shopsphere.com',
            defaults={'first_name': 'Admin', 'last_name': 'User', 'role': 'admin', 'is_staff': True, 'is_superuser': True}
        )
        admin.set_password('Admin@123')
        admin.save()

        self.stdout.write('Creating seller user...')
        seller, _ = User.objects.get_or_create(
            email='seller@shopsphere.com',
            defaults={'first_name': 'Rahul', 'last_name': 'Sharma', 'role': 'seller'}
        )
        seller.set_password('Seller@123')
        seller.save()
        SellerProfile.objects.get_or_create(
            user=seller,
            defaults={
                'business_name': 'TechZone India',
                'business_email': 'seller@shopsphere.com',
                'business_phone': '9876543210',
                'business_address': 'MG Road, Bangalore, Karnataka 560001',
                'is_approved': True,
            }
        )

        self.stdout.write('Creating customer user...')
        customer, _ = User.objects.get_or_create(
            email='customer@shopsphere.com',
            defaults={'first_name': 'Priya', 'last_name': 'Nair', 'role': 'customer'}
        )
        customer.set_password('Customer@123')
        customer.save()

        self.stdout.write('Creating categories...')
        cat_map = {}
        for cat_data in CATEGORIES:
            cat, _ = Category.objects.get_or_create(
                slug=cat_data['slug'],
                defaults={'name': cat_data['name'], 'description': cat_data['description']}
            )
            cat_map[cat_data['slug']] = cat
        # Set parent categories
        for child_slug, parent_slug in [
            ('smartphones', 'electronics'),
            ('laptops', 'electronics'),
            ('audio', 'electronics'),
            ('mens-clothing', 'fashion'),
            ('womens-clothing', 'fashion'),
        ]:
            child = cat_map[child_slug]
            child.parent = cat_map[parent_slug]
            child.save()

        self.stdout.write('Creating brands...')
        brand_map = {}
        for b in BRANDS:
            brand, _ = Brand.objects.get_or_create(slug=b['slug'], defaults={'name': b['name']})
            brand_map[b['slug']] = brand

        self.stdout.write(f'Creating {len(PRODUCTS)} products...')
        for p_data in PRODUCTS:
            slug = slugify(p_data['name'])
            counter = 1
            base_slug = slug
            while Product.objects.filter(slug=slug).exists():
                slug = f"{base_slug}-{counter}"
                counter += 1
            sku = f"SKU-{slug[:10].upper().replace('-', '')}{random.randint(100, 999)}"
            product, created = Product.objects.get_or_create(
                slug=slug,
                defaults={
                    'seller': seller,
                    'category': cat_map.get(p_data['category']),
                    'brand': brand_map.get(p_data['brand']),
                    'name': p_data['name'],
                    'description': p_data['description'],
                    'short_description': p_data['short_description'],
                    'price': Decimal(str(p_data['price'])),
                    'discount_price': Decimal(str(p_data['discount_price'])),
                    'stock': p_data['stock'],
                    'is_featured': p_data.get('is_featured', False),
                    'average_rating': Decimal(str(p_data['rating'])),
                    'review_count': p_data['reviews'],
                    'sku': sku,
                    'is_active': True,
                }
            )
            if created:
                self.stdout.write(f'  ✓ {product.name}')

        self.stdout.write(self.style.SUCCESS(f'\n✅ Seed complete!'))
        self.stdout.write('  Admin: admin@shopsphere.com / Admin@123')
        self.stdout.write('  Seller: seller@shopsphere.com / Seller@123')
        self.stdout.write('  Customer: customer@shopsphere.com / Customer@123')
        self.stdout.write(f'  Products created: {Product.objects.count()}')
