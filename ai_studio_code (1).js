import React, { useState, useMemo, useEffect } from 'react';
import {
  StyleSheet, Text, View, ScrollView, TextInput, Image, TouchableOpacity,
  Dimensions, FlatList, StatusBar, SafeAreaView, Alert
} from 'react-native';
import { 
  MaterialIcons, Ionicons, FontAwesome5, Feather 
} from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// --- THEME & COLORS ---
const COLORS = {
  primary: '#2874F0', // Flipkart Blue
  accent: '#FF9900',  // Amazon Orange
  bg: '#F1F3F6',
  white: '#FFFFFF',
  black: '#212121',
  gray: '#878787',
  success: '#388E3C',
  border: '#E0E0E0'
};

// --- MOCK DATA ---
const PRODUCTS = [
  { id: 1, name: 'Zyvora Phone 15 Pro Max', price: 144900, oldPrice: 159900, rating: 4.8, category: 'Mobiles', img: 'https://m.media-amazon.com/images/I/81Sig6biNGL._SL1500_.jpg', desc: 'Titanium design, A17 Pro chip, and a revolutionary camera system.' },
  { id: 2, name: 'Zyvora Buds Pro 2', price: 24990, oldPrice: 29990, rating: 4.7, category: 'Electronics', img: 'https://m.media-amazon.com/images/I/61vJBe4ufvL._SL1500_.jpg', desc: 'Industry-leading noise cancellation and spatial audio.' },
  { id: 3, name: 'Smart Watch Series Z', price: 45000, oldPrice: 52000, rating: 4.6, category: 'Electronics', img: 'https://m.media-amazon.com/images/I/61f94WnS6VL._SL1500_.jpg', desc: 'Advanced health tracking and LTE connectivity.' },
  { id: 4, name: 'Premium Tech Backpack', price: 1999, oldPrice: 3999, rating: 4.3, category: 'Fashion', img: 'https://m.media-amazon.com/images/I/71Y-t0X+XvL._SL1500_.jpg', desc: 'Water-resistant with anti-theft compartments.' },
];

export default function ZyvoraApp() {
  const [screen, setScreen] = useState('HOME'); // HOME, DETAILS, CART, TRACKING
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');

  // --- CORE LOGIC ---
  const addToCart = (product) => {
    setCart((prev) => {
      const exists = prev.find(i => i.id === product.id);
      if (exists) return prev.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i);
      return [...prev, { ...product, qty: 1 }];
    });
    Alert.alert("Zyvora Bag", "Item added successfully!");
  };

  const updateQty = (id, delta) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, qty: Math.max(1, i.qty + delta) } : i));
  };

  const removeFromCart = (id) => setCart(prev => prev.filter(i => i.id !== id));

  const subtotal = useMemo(() => cart.reduce((sum, i) => sum + (i.price * i.qty), 0), [cart]);

  // --- UI COMPONENTS ---
  const Header = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <Text style={styles.logo}>Zyvora</Text>
        <View style={styles.headerIcons}>
          <TouchableOpacity onPress={() => setScreen('CART')}>
            <Ionicons name="cart-outline" size={28} color="white" />
            {cart.length > 0 && <View style={styles.badge}><Text style={styles.badgeText}>{cart.length}</Text></View>}
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={COLORS.gray} />
        <TextInput placeholder="Search Zyvora..." style={styles.searchInput} value={search} onChangeText={setSearch} />
        <MaterialIcons name="mic" size={22} color={COLORS.accent} />
      </View>
    </View>
  );

  const ProductCard = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => { setSelectedProduct(item); setScreen('DETAILS'); }}>
      <Image source={{ uri: item.img }} style={styles.cardImg} />
      <Text numberOfLines={2} style={styles.cardName}>{item.name}</Text>
      <View style={styles.priceRow}>
        <Text style={styles.price}>₹{item.price.toLocaleString()}</Text>
        <Text style={styles.oldPrice}>₹{item.oldPrice.toLocaleString()}</Text>
      </View>
      <TouchableOpacity style={styles.addBtn} onPress={() => addToCart(item)}>
        <Text style={styles.addBtnText}>Add to Cart</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  // --- SCREENS ---
  if (screen === 'HOME') {
    return (
      <SafeAreaView style={styles.container}>
        <Header />
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.banner}>
            <Text style={styles.bannerTitle}>BIG UPGRADE SALE</Text>
            <Text style={styles.bannerSub}>Min 50% Off on Tech</Text>
          </TouchableOpacity>
          <View style={styles.grid}>
            {PRODUCTS.filter(p => p.name.toLowerCase().includes(search.toLowerCase())).map(p => <ProductCard key={p.id} item={p} />)}
          </View>
        </ScrollView>
        <BottomNav active="home" setScreen={setScreen} />
      </SafeAreaView>
    );
  }

  if (screen === 'DETAILS') {
    return (
      <SafeAreaView style={[styles.container, { backgroundColor: 'white' }]}>
        <TouchableOpacity style={styles.backBtn} onPress={() => setScreen('HOME')}>
          <Ionicons name="arrow-back" size={28} color="black" />
        </TouchableOpacity>
        <ScrollView>
          <Image source={{ uri: selectedProduct.img }} style={styles.detailsImg} />
          <View style={styles.detailsBody}>
            <Text style={styles.detailsName}>{selectedProduct.name}</Text>
            <Text style={styles.priceLarge}>₹{selectedProduct.price.toLocaleString()}</Text>
            <Text style={styles.detailsDesc}>{selectedProduct.desc}</Text>
            <TouchableOpacity style={styles.buyBtn} onPress={() => addToCart(selectedProduct)}>
              <Text style={styles.buyBtnText}>ADD TO ZYVORA BAG</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (screen === 'CART') {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.cartHeader}><Text style={styles.screenTitle}>My Bag ({cart.length})</Text></View>
        {cart.length === 0 ? (
          <View style={styles.center}><Text>Your Bag is Empty</Text></View>
        ) : (
          <ScrollView style={{ padding: 15 }}>
            {cart.map(item => (
              <View key={item.id} style={styles.cartCard}>
                <Image source={{ uri: item.img }} style={styles.cartImgSmall} />
                <View style={{ flex: 1, marginLeft: 15 }}>
                  <Text style={styles.cardName}>{item.name}</Text>
                  <Text style={styles.price}>₹{item.price.toLocaleString()}</Text>
                  <View style={styles.qtyRow}>
                    <TouchableOpacity onPress={() => updateQty(item.id, -1)} style={styles.qtyBtn}><Text>-</Text></TouchableOpacity>
                    <Text style={{ marginHorizontal: 15 }}>{item.qty}</Text>
                    <TouchableOpacity onPress={() => updateQty(item.id, 1)} style={styles.qtyBtn}><Text>+</Text></TouchableOpacity>
                    <TouchableOpacity onPress={() => removeFromCart(item.id)} style={{ marginLeft: 'auto' }}><Feather name="trash" size={20} color="red" /></TouchableOpacity>
                  </View>
                </View>
              </View>
            ))}
            <View style={styles.summary}>
              <Text style={styles.totalLabel}>Total: ₹{subtotal.toLocaleString()}</Text>
              <TouchableOpacity style={styles.checkoutBtn} onPress={() => { Alert.alert("Order Placed", "Your Zyvora order is on its way!"); setCart([]); setScreen('HOME'); }}>
                <Text style={styles.buyBtnText}>CHECKOUT</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        )}
        <BottomNav active="cart" setScreen={setScreen} />
      </SafeAreaView>
    );
  }

  return null;
}

const BottomNav = ({ active, setScreen }) => (
  <View style={styles.footer}>
    <TouchableOpacity onPress={() => setScreen('HOME')} style={styles.navItem}>
      <Ionicons name="home" size={24} color={active === 'home' ? COLORS.primary : 'gray'} />
      <Text style={{ fontSize: 10, color: active === 'home' ? COLORS.primary : 'gray' }}>Home</Text>
    </TouchableOpacity>
    <TouchableOpacity onPress={() => setScreen('CART')} style={styles.navItem}>
      <Ionicons name="cart" size={24} color={active === 'cart' ? COLORS.primary : 'gray'} />
      <Text style={{ fontSize: 10, color: active === 'cart' ? COLORS.primary : 'gray' }}>Cart</Text>
    </TouchableOpacity>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { backgroundColor: COLORS.primary, padding: 15, paddingTop: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  logo: { fontSize: 24, fontWeight: 'bold', color: 'white', italic: 'italic' },
  searchBar: { backgroundColor: 'white', height: 45, borderRadius: 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12 },
  searchInput: { flex: 1, marginHorizontal: 10 },
  headerIcons: { flexDirection: 'row' },
  badge: { position: 'absolute', right: -5, top: -5, backgroundColor: COLORS.accent, borderRadius: 10, width: 18, height: 18, justifyContent: 'center', alignItems: 'center' },
  badgeText: { color: 'white', fontSize: 10, fontWeight: 'bold' },
  banner: { margin: 15, backgroundColor: COLORS.accent, borderRadius: 12, padding: 20 },
  bannerTitle: { color: 'white', fontSize: 22, fontWeight: 'bold' },
  bannerSub: { color: 'white', fontSize: 14, marginTop: 5 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8, justifyContent: 'space-between' },
  card: { width: (width / 2) - 15, backgroundColor: 'white', borderRadius: 10, padding: 12, marginBottom: 12 },
  cardImg: { width: '100%', height: 120, resizeMode: 'contain' },
  cardName: { fontSize: 14, fontWeight: '500', marginTop: 10 },
  priceRow: { flexDirection: 'row', alignItems: 'center', marginTop: 5 },
  price: { fontSize: 16, fontWeight: 'bold' },
  oldPrice: { fontSize: 12, textDecorationLine: 'line-through', color: COLORS.gray, marginLeft: 5 },
  addBtn: { marginTop: 10, backgroundColor: COLORS.primary, padding: 8, borderRadius: 6, alignItems: 'center' },
  addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 12 },
  backBtn: { padding: 15 },
  detailsImg: { width: width, height: 350, resizeMode: 'contain' },
  detailsBody: { padding: 20 },
  detailsName: { fontSize: 22, fontWeight: 'bold' },
  priceLarge: { fontSize: 28, fontWeight: 'bold', marginVertical: 10 },
  detailsDesc: { color: '#555', lineHeight: 22 },
  buyBtn: { backgroundColor: COLORS.accent, padding: 15, borderRadius: 8, marginTop: 30, alignItems: 'center' },
  buyBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  cartHeader: { backgroundColor: 'white', padding: 15, borderBottomWidth: 1, borderColor: '#eee' },
  screenTitle: { fontSize: 20, fontWeight: 'bold' },
  cartCard: { flexDirection: 'row', backgroundColor: 'white', padding: 12, borderRadius: 10, marginBottom: 12 },
  cartImgSmall: { width: 80, height: 80, resizeMode: 'contain' },
  qtyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  qtyBtn: { width: 30, height: 30, backgroundColor: '#eee', justifyContent: 'center', alignItems: 'center', borderRadius: 5 },
  summary: { marginTop: 20, padding: 20, backgroundColor: 'white', borderRadius: 12 },
  totalLabel: { fontSize: 22, fontWeight: 'bold', textAlign: 'right' },
  checkoutBtn: { marginTop: 15, backgroundColor: COLORS.primary, padding: 15, borderRadius: 8, alignItems: 'center' },
  footer: { height: 60, backgroundColor: 'white', flexDirection: 'row', borderTopWidth: 1, borderColor: '#eee' },
  navItem: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});