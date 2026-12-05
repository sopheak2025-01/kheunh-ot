/**
 * Test data an admin can load from the Admin Console ("Load sample data").
 * Two reports per category (one lost, one found), with real photos from Wikimedia Commons
 * (free licences, credited in `photoCredit`), copied into this project's Cloudinary account.
 *
 * `daysAgo` spreads the reports over the last weeks; `status` lets a few start as
 * claimed or returned so every screen (including the Returned archive) has something to show.
 */
const CLOUD = "https://res.cloudinary.com/jnvxl6b0/image/upload";
const COMMONS = "https://commons.wikimedia.org/wiki/File:";

export const SAMPLE_REPORTS = [
  // Electronics
  {
    itemName: "Gold 13-inch MacBook Air",
    category: "Electronics",
    reportType: "lost",
    description: "Gold MacBook Air left at the window study pods. Has a small scratch near the trackpad.",
    location: "Main Library, 2nd Floor",
    daysAgo: 2,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455890/qcjhe7k7g9addygoxnbb.jpg`,
    photoCredit: { author: "嘉傑", license: "Public domain", source: `${COMMONS}Macbook_Air.jpeg` }
  },
  {
    itemName: "Bose Noise-Cancelling Headphones with Case",
    category: "Electronics",
    reportType: "found",
    description: "Black over-ear headphones with their carry case, found on a bench outside the lecture hall.",
    location: "Engineering Complex, Hall C",
    daysAgo: 1,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455892/t3afi5izyufwlrti5iqd.jpg`,
    photoCredit: { author: "Florian Fuchs", license: "CC BY-SA 3.0", source: `${COMMONS}Bose_QuietComfort_25_Acoustic_Noise_Cancelling_Headphones_with_Carry_Case.jpg` }
  },

  // Phones and tablets
  {
    itemName: "Black iPhone 15",
    category: "Phones and tablets",
    reportType: "lost",
    description: "Black iPhone 15 with no case. Lock screen shows a mountain photo.",
    location: "Student Union Food Court",
    daysAgo: 3,
    status: "claimed",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455895/sxljyzvhiwqwb0girx6e.jpg`,
    photoCredit: { author: "ThePhotoGraphIc", license: "CC BY-SA 4.0", source: `${COMMONS}Back_of_iPhone_15.jpg` }
  },
  {
    itemName: "Silver iPad",
    category: "Phones and tablets",
    reportType: "found",
    description: "Silver iPad left on a desk after the evening lecture. Screen is locked.",
    location: "Science Building, Room 204",
    daysAgo: 5,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455897/zyoyliexlvzg2k7fwfze.jpg`,
    photoCredit: { author: "彭家杰", license: "CC BY-SA 4.0", source: `${COMMONS}Apple_iPad.jpg` }
  },

  // Wallets and purses
  {
    itemName: "Dark Leather Bi-fold Wallet",
    category: "Wallets and purses",
    reportType: "lost",
    description: "Dark leather bi-fold wallet with bank cards and a bus pass inside.",
    location: "Campus Gym Locker Room",
    daysAgo: 12,
    status: "resolved",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455899/tdvfmckmlxe48mcfo818.jpg`,
    photoCredit: { author: "Eugenepik", license: "CC BY-SA 4.0", source: `${COMMONS}Leather_bi-fold_wallet_by_Eugene_Pik_(2021)_04.jpg` }
  },
  {
    itemName: "Red Leather Cardholder",
    category: "Wallets and purses",
    reportType: "found",
    description: "Red textured leather cardholder found near the coffee kiosk.",
    location: "Business School Lobby",
    daysAgo: 4,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455902/bifyg7sdmi9g7nk7tbwe.jpg`,
    photoCredit: { author: "Well-Informed Optimist", license: "CC BY-SA 4.0", source: `${COMMONS}Red_leather_credit_card_holder.jpg` }
  },

  // Bags and backpacks
  {
    itemName: "Gray Canvas Backpack",
    category: "Bags and backpacks",
    reportType: "lost",
    description: "Gray canvas backpack with brown leather straps. Contains a notebook and a charger.",
    location: "Sports Field Bleachers",
    daysAgo: 6,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455905/en3mifghtza4kjqxgvxx.jpg`,
    photoCredit: { author: "Виктор Пинчук", license: "CC BY-SA 4.0", source: `${COMMONS}Backpack_small.jpg` }
  },
  {
    itemName: "Black Wikipedia Tote Bag",
    category: "Bags and backpacks",
    reportType: "found",
    description: "Black cotton tote bag with a Wikipedia logo, left on a chair in the reading room.",
    location: "Main Library, Reading Room",
    daysAgo: 2,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455908/mdrkfv8cwzrjxrvelg3v.jpg`,
    photoCredit: { author: "Wikiolo", license: "CC BY-SA 4.0", source: `${COMMONS}Wikipedia_tote_bag.JPG` }
  },

  // Books and documents
  {
    itemName: "Stack of Chemistry Textbooks",
    category: "Books and documents",
    reportType: "lost",
    description: "Several chemistry textbooks in a plastic bag. My name is written inside the covers.",
    location: "Chemistry Lab Building, Ground Floor",
    daysAgo: 9,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455911/mwzjxgywfg6pcbsvdyse.jpg`,
    photoCredit: { author: "Abdullah BinHaroon", license: "CC0", source: `${COMMONS}Different_Chemistry_Textbooks.jpg` }
  },
  {
    itemName: "Black 3-Ring Binder with Notes",
    category: "Books and documents",
    reportType: "found",
    description: "Black binder full of handwritten lecture notes, found in the lecture theatre.",
    location: "Lecture Theatre 1",
    daysAgo: 15,
    status: "resolved",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455913/omzmohq5ls4fgh9dshhw.jpg`,
    photoCredit: { author: "luke launderville", license: "CC BY-SA 3.0", source: `${COMMONS}Three_ring_binder.JPG` }
  },

  // Keys
  {
    itemName: "Door Key on Silver Key Ring",
    category: "Keys",
    reportType: "lost",
    description: "Single silver door key on a round key ring. Probably dropped on the way to the dorms.",
    location: "Path between Library and North Dorms",
    daysAgo: 1,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455915/arnf40szz7rcarichdhm.jpg`,
    photoCredit: { author: "Pittigrilli", license: "CC BY-SA 4.0", source: `${COMMONS}Door_key_for_lock_type_BKS_Janus_on_keyring.jpg` }
  },
  {
    itemName: "BMW Car Key",
    category: "Keys",
    reportType: "found",
    description: "BMW car key with a blue trim, found in the parking lot near the entrance.",
    location: "Parking Lot B",
    daysAgo: 7,
    status: "claimed",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455918/fd8kjmg84a6a8knhhvdc.jpg`,
    photoCredit: { author: "Adder3824", license: "CC BY-SA 4.0", source: `${COMMONS}BMW_Car_Key.jpg` }
  },

  // Clothing
  {
    itemName: "Black Printed Hoodie",
    category: "Clothing",
    reportType: "lost",
    description: "Black hoodie with a white printed design on the front and sleeves. Size M.",
    location: "Student Center, 3rd Floor Lounge",
    daysAgo: 4,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455922/baipqh8nuo8cg1erev7a.jpg`,
    photoCredit: { author: "YoussefTahoun", license: "CC0", source: `${COMMONS}Hoodie_m7agar.jpg` }
  },
  {
    itemName: "Gray Windbreaker Jacket",
    category: "Clothing",
    reportType: "found",
    description: "Gray hooded windbreaker left on a chair in the cafeteria.",
    location: "Main Cafeteria",
    daysAgo: 20,
    status: "resolved",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455927/mcpbkfqqabjhsp0fljyh.jpg`,
    photoCredit: { author: "Ingolfson", license: "Public domain", source: `${COMMONS}Windbreaker_Jacket,_Hood_Outside.jpg` }
  },

  // Jewelry
  {
    itemName: "Seiko Automatic Diver Watch",
    category: "Jewelry",
    reportType: "lost",
    description: "Stainless steel Seiko diver watch with a black dial. Took it off at the pool.",
    location: "Aquatics Center",
    daysAgo: 8,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455930/nttdac1zxzvn4gwdlybr.jpg`,
    photoCredit: { author: "Dnalor 01", license: "CC BY-SA 3.0", source: `${COMMONS}Seiko_Automatic_Diver%27s_200m.jpg` }
  },
  {
    itemName: "Vintage Bracelet with Amber Stones",
    category: "Jewelry",
    reportType: "found",
    description: "Antique-style chain bracelet with round amber-coloured stones, found in the restroom.",
    location: "Arts Building, 1st Floor",
    daysAgo: 3,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455933/w0owbnhquapmoyjm7zfv.jpg`,
    photoCredit: { author: "Unknown author", license: "CC BY 4.0", source: `${COMMONS}Bracelet,_gold_with_gemstones_(AM_19290-1).jpg` }
  },

  // Student ID cards
  {
    itemName: "Student ID Card on Orange Lanyard",
    category: "Student ID cards",
    reportType: "lost",
    description: "Student ID card in a clear holder on an orange lanyard.",
    location: "Bus Stop outside Main Gate",
    daysAgo: 2,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455935/ix0mkz0jl8p5ote0xfhi.jpg`,
    photoCredit: { author: "UnixMiB community", license: "CC0", source: `${COMMONS}LinuxDay_Milano_2022_gadget_lanyard.jpg` }
  },
  {
    itemName: "White Building Access Key Card",
    category: "Student ID cards",
    reportType: "found",
    description: "White access key card found next to the dormitory entrance reader.",
    location: "South Residence Hall Entrance",
    daysAgo: 10,
    status: "resolved",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455938/xclbzekpiwwknpz9k5hz.jpg`,
    photoCredit: { author: "Solomon203", license: "CC BY-SA 4.0", source: `${COMMONS}RFID_key_card_of_The_Howard_Plaza_Hotel_Taipei_20181006.jpg` }
  },

  // Other
  {
    itemName: "Aviator Sunglasses",
    category: "Other",
    reportType: "lost",
    description: "Silver-frame aviator sunglasses with dark lenses.",
    location: "Outdoor Amphitheater",
    daysAgo: 5,
    status: "active",
    contactPreference: "Email",
    imageURL: `${CLOUD}/v1796455941/uwqkb0jp2quqbhynd8gc.jpg`,
    photoCredit: { author: "Gohstyman", license: "CC BY 4.0", source: `${COMMONS}Aviator_sunglasses_2.jpg` }
  },
  {
    itemName: "Black Stainless Steel Water Bottle",
    category: "Other",
    reportType: "found",
    description: "Black insulated bottle with a silver cap, left by the treadmills.",
    location: "Recreation Center, Cardio Room",
    daysAgo: 1,
    status: "active",
    contactPreference: "Campus Security Desk",
    imageURL: `${CLOUD}/v1796455943/lxo4gyfb3fev1yk14ebe.jpg`,
    photoCredit: { author: "Gannu03", license: "CC BY-SA 4.0", source: `${COMMONS}Stainless_Steel_Water_Bottle.jpg` }
  }
];
