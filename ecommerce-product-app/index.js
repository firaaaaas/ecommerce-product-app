const search = document.getElementById("search") ;
const category = document.getElementById("category") ;
const sort = document.getElementById("sort") ;
const productsGrid = document.getElementById("productsGrid") ;
const shoppingCard = document.getElementById("shoppingCard") ;

let myCard = [] ;
let products = [] ;

const url = "https://fakestoreapi.com/products" ;

//get products from API
async function getData() {
    const response = await fetch(url) ;

    if(!response.ok) {
        throw new Error("Couldn't get products. Please try again.") ;
    }

    const data = await response.json() ;
    return data ;
}

//loading state + error handling
async function init() {
    search.disabled = true ;
    search.classList.add("opacity-50", "cursor-not-allowed") ;
    productsGrid.innerHTML = `
        <p class="col-span-full text-center text-gray-300 text-lg py-10">
            Loading products...
        </p>
    ` ;

    try {
        products = await getData() ;
        displayProducts(products) ;
    }
    catch(error) {
        console.error("Error loading products:", error) ;

        productsGrid.innerHTML = `
            <div class="col-span-full text-center bg-white/5 border border-red-400/30 rounded-xl p-6">
                <p class="text-red-400 text-lg font-semibold mb-3">
                    Couldn't load products.
                </p>
                <p class="text-gray-400 mb-4">
                    Please check your internet connection and try again.
                </p>
                <button type="button" onclick="init()" class="bg-green-500 hover:bg-green-600 px-5 py-2 rounded-lg cursor-pointer transition">
                    Try Again
                </button>
            </div>
        ` ;
    }
    finally {
        search.disabled = false ;
        search.classList.remove("opacity-50", "cursor-not-allowed") ;
    }
}

init() ;

//create one product card
function createProduct(product) {
    return `
        <div class="bg-white/5 border border-white/10 rounded-2xl p-4 shadow-lg hover:scale-[1.02] transition duration-300 flex flex-col gap-3">

            <div class="h-44 flex items-center justify-center bg-white rounded-xl p-3 relative">
                <span class="imageFallback hidden text-gray-500 text-sm text-center">Image unavailable</span>
                <img src="${product.image}" alt="${product.title}" loading="lazy" class="productImage h-full max-w-full object-contain" onerror="this.classList.add('hidden'); this.previousElementSibling.classList.remove('hidden')">
            </div>

            <h2 class="text-white font-semibold text-sm line-clamp-2 min-h-10">${product.title}</h2>

            <p class="text-xs text-gray-400 capitalize">${product.category}</p>

            <div class="text-green-400 font-bold text-lg">$${product.price.toFixed(2)}</div>

            <button type="button" onclick="addToCard(${product.id})" class="mt-auto bg-red-600 hover:bg-red-700 text-white py-2 rounded-xl cursor-pointer transition">
                Add To Cart
            </button>

        </div>
    ` ;
}

//sort products
function applySort(elements) {

    if (sort.value === "priceL->H") {
        elements.sort((a, b) => a.price - b.price) ;
    }
    else if (sort.value === "priceH->L") {
        elements.sort((a, b) => b.price - a.price) ;
    }
    else if (sort.value === "nameA->Z") {
        elements.sort((a, b) => a.title.localeCompare(b.title)) ;
    }
    else if (sort.value === "nameZ->A") {
        elements.sort((a, b) => b.title.localeCompare(a.title)) ;
    }

    return elements ;
}

//filter products by category
function applyFiltering() {
    let data = [...products] ;
    let newCat ;

    if (category.value === "allCategories") {
        newCat = data ;
    }
    else {
        newCat = data.filter(element => element.category === category.value) ;
    }

    const newProducts = applySort(newCat) ;
    return newProducts ;
}

//display products
function displayProducts(productsToDisplay) {
    productsGrid.innerHTML = "" ;

    if (productsToDisplay.length === 0) {
        productsGrid.innerHTML = `
            <p class="col-span-full text-center text-gray-400 py-10">
                No products found in this category.
            </p>
        ` ;
        return ;
    }

    productsToDisplay.forEach(product => {
        productsGrid.innerHTML += createProduct(product) ;
    }) ;
}

//search button
search.addEventListener("click", () => {
    const newProducts = applyFiltering() ;
    displayProducts(newProducts) ;
}) ;

//add product to cart
function addToCard(id) {
    const product = products.find(p => p.id === id) ;

    if (!product) return ;

    const existingItem = myCard.find(item => item.id === id) ;

    if (!existingItem) {
        myCard.push({ ...product, quantity: 1 }) ;
    }
    else {
        existingItem.quantity++ ;
    }

    saveMyCard() ;
    displayCardItems() ;
    calculate_displayTotal() ;
}

//create one cart item
function createCardItem(item) {
    return `
        <div class="bg-white/5 border border-white/10 rounded-xl p-4 flex flex-col sm:flex-row gap-4 items-center">

            <div class="w-20 h-20 bg-white rounded-lg p-2 flex items-center justify-center shrink-0">
                <span class="imageFallback hidden text-gray-500 text-xs text-center">No image</span>
                <img src="${item.image}" alt="${item.title}" loading="lazy" class="productImage w-full h-full object-contain" onerror="this.classList.add('hidden'); this.previousElementSibling.classList.remove('hidden')">
            </div>

            <div class="flex-1 min-w-0 text-center sm:text-left">
                <h3 class="text-white font-semibold">${item.title}</h3>
                <p class="text-sm text-gray-400">Unit Price: $${item.price.toFixed(2)}</p>
                <p class="text-green-400 font-bold">Total: $${(item.price * item.quantity).toFixed(2)}</p>
            </div>

            <div class="flex flex-row sm:flex-col items-center gap-3 sm:gap-2">
                <button type="button" onclick="addToCard(${item.id})" class="bg-green-600 hover:bg-green-700 text-white w-8 h-8 rounded-lg cursor-pointer">+</button>
                <span class="text-white font-bold">${item.quantity}</span>
                <button type="button" onclick="decreaseFromCard(${item.id})" class="bg-red-600 hover:bg-red-700 text-white w-8 h-8 rounded-lg cursor-pointer">-</button>
            </div>

        </div>
    ` ;
}

//decrease quantity or remove item
function decreaseFromCard(id) {
    const item = myCard.find(p => p.id === id) ;

    if (!item) return ;

    item.quantity-- ;

    if (item.quantity <= 0) {
        myCard = myCard.filter(p => p.id !== id) ;
    }

    saveMyCard() ;
    displayCardItems() ;
    calculate_displayTotal() ;
}

//display cart items
function displayCardItems() {
    shoppingCard.innerHTML = "" ;

    if (myCard.length === 0) {
        shoppingCard.innerHTML = `
            <p class="text-gray-400 text-lg">Your cart is empty.</p>
        ` ;
    }
    else {
        myCard.forEach(item => {
            shoppingCard.innerHTML += createCardItem(item) ;
        }) ;
    }
}

//calculate total price
function calculate_displayTotal() {
    const total = myCard.reduce((sum, item) => {
        return sum + item.price * item.quantity ;
    }, 0) ;

    document.getElementById("total").textContent = `$${total.toFixed(2)}` ;
}

//save cart in localStorage
function saveMyCard() {
    localStorage.setItem("myCard", JSON.stringify(myCard)) ;
}

//load saved cart
function loadMyCard() {
    const data = localStorage.getItem("myCard") ;

    try {
        myCard = data ? JSON.parse(data) : [] ;

        if (!Array.isArray(myCard)) {
            myCard = [] ;
        }
    }
    catch(error) {
        console.error("Couldn't load the saved cart:", error) ;
        myCard = [] ;
    }

    displayCardItems() ;
    calculate_displayTotal() ;
}

loadMyCard() ;
