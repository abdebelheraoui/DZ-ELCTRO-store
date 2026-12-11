// ==========================================
// PRODUCT DETAILS SCREEN
// Fetches single product via GET /api/products/:id + Add to Cart + Admin Edit/Delete
// ==========================================

import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/axios';
import { COLORS } from '../constants/theme';
import { formatCurrency, getDiscountPercent } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { AdminProductModal } from '../components/AdminProductModal';

export const ProductDetailsScreen = ({ route, navigation }) => {
  const { productId, initialProduct } = route.params || {};
  const { addToCart, favorites, toggleFavorite } = useCart();
  const { isAdmin } = useAuth();

  const [product, setProduct] = useState(initialProduct || null);
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [editVisible, setEditVisible] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!productId) return;
    if (!product) setLoading(true);
    setError(null);

    try {
      const { data } = await api.get(`/products/${productId}`);
      setProduct(data);
    } catch (err) {
      if (!product) {
        setError(getErrorMessage(err, 'Failed to load product details'));
      }
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  const handleAddToCart = () => {
    if (!product || !product.inStock) return;
    addToCart(product, quantity);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1500);
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Product',
      `Are you sure you want to delete "${product.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            setDeleting(true);
            try {
              await api.delete(`/products/${product._id}`);
              navigation.goBack();
            } catch (err) {
              Alert.alert('Error', getErrorMessage(err, 'Failed to delete product'));
            } finally {
              setDeleting(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={styles.centerState}>
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text style={styles.stateText}>Loading product details...</Text>
      </View>
    );
  }

  if (error || !product) {
    return (
      <View style={styles.centerState}>
        <Ionicons name="alert-circle-outline" size={52} color={COLORS.danger} />
        <Text style={styles.errorTitle}>Failed to load product</Text>
        <Text style={styles.errorSub}>{error || 'Product not found'}</Text>
        <TouchableOpacity style={styles.retryBtn} onPress={loadProduct}>
          <Text style={styles.retryText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const id = product._id || product.id;
  const isFavorited = favorites.includes(id);
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Hero Image */}
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: product.image }}
            style={styles.heroImage}
            resizeMode="cover"
          />

          {!!product.tag && (
            <View style={styles.tagBadge}>
              <Text style={styles.tagText}>{product.tag}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.favBtn, isFavorited && styles.favBtnActive]}
            onPress={() => toggleFavorite(id)}
          >
            <Ionicons
              name={isFavorited ? 'heart' : 'heart-outline'}
              size={22}
              color={isFavorited ? COLORS.accent : COLORS.textMuted}
            />
          </TouchableOpacity>
        </View>

        {/* Product Info */}
        <View style={styles.body}>
          <View style={styles.topRow}>
            <Text style={styles.category}>{product.category}</Text>
            <View
              style={[
                styles.stockBadge,
                product.inStock ? styles.inStockBg : styles.outStockBg,
              ]}
            >
              <Text
                style={[
                  styles.stockText,
                  product.inStock ? styles.inStockText : styles.outStockText,
                ]}
              >
                {product.inStock ? 'In Stock' : 'Out of Stock'}
              </Text>
            </View>
          </View>

          <Text style={styles.title}>{product.name}</Text>

          {/* Rating */}
          <View style={styles.ratingRow}>
            <Ionicons name="star" size={16} color={COLORS.warning} />
            <Text style={styles.ratingValue}>{product.rating ?? 0}</Text>
            <Text style={styles.reviewsCount}>
              ({product.reviewsCount ?? 0} reviews)
            </Text>
          </View>

          {/* Price Block */}
          <View style={styles.priceBox}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            {!!product.originalPrice && product.originalPrice > product.price && (
              <>
                <Text style={styles.originalPrice}>
                  {formatCurrency(product.originalPrice)}
                </Text>
                {discountPercent !== null && (
                  <View style={styles.discountPill}>
                    <Text style={styles.discountText}>-{discountPercent}% OFF</Text>
                  </View>
                )}
              </>
            )}
          </View>

          {/* Description */}
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{product.description}</Text>

          {/* Quantity Selector */}
          <View style={styles.qtySection}>
            <Text style={styles.qtyLabel}>Quantity</Text>
            <View style={styles.qtyControls}>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Ionicons name="remove" size={18} color={COLORS.textMain} />
              </TouchableOpacity>
              <Text style={styles.qtyValue}>{quantity}</Text>
              <TouchableOpacity
                style={styles.qtyBtn}
                onPress={() => setQuantity((q) => q + 1)}
              >
                <Ionicons name="add" size={18} color={COLORS.textMain} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Admin Controls */}
          {isAdmin && (
            <View style={styles.adminBar}>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => setEditVisible(true)}
              >
                <Ionicons name="create-outline" size={18} color={COLORS.primary} />
                <Text style={styles.editBtnText}>Edit Product</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator size="small" color={COLORS.danger} />
                ) : (
                  <>
                    <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                    <Text style={styles.deleteBtnText}>Delete</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Sticky Action Bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomPrice}>
          <Text style={styles.bottomPriceLabel}>Total</Text>
          <Text style={styles.bottomPriceVal}>
            {formatCurrency(product.price * quantity)}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.addCartBtn,
            addedFeedback && styles.addCartBtnSuccess,
            !product.inStock && styles.addCartBtnDisabled,
          ]}
          onPress={handleAddToCart}
          disabled={!product.inStock}
        >
          <Ionicons
            name={addedFeedback ? 'checkmark-circle' : 'cart'}
            size={20}
            color={COLORS.white}
          />
          <Text style={styles.addCartBtnText}>
            {!product.inStock
              ? 'Unavailable'
              : addedFeedback
              ? 'Added to Cart!'
              : 'Add to Cart'}
          </Text>
        </TouchableOpacity>
      </View>

      <AdminProductModal
        visible={editVisible}
        product={product}
        onClose={() => setEditVisible(false)}
        onSaved={loadProduct}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: COLORS.bgPage,
  },
  stateText: {
    marginTop: 12,
    fontSize: 14,
    color: COLORS.textMuted,
  },
  errorTitle: {
    marginTop: 12,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  errorSub: {
    marginTop: 6,
    fontSize: 13.5,
    color: COLORS.textMuted,
    textAlign: 'center',
  },
  retryBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: '700',
  },
  imageWrapper: {
    position: 'relative',
    width: '100%',
    height: 300,
    backgroundColor: COLORS.bgMuted,
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    bottom: 14,
    left: 14,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
  },
  tagText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  favBtn: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtnActive: {
    backgroundColor: COLORS.accentLight,
  },
  body: {
    padding: 18,
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    marginTop: -18,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  category: {
    fontSize: 12,
    fontWeight: '800',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.7,
  },
  stockBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  inStockBg: {
    backgroundColor: COLORS.successLight,
  },
  outStockBg: {
    backgroundColor: COLORS.dangerLight,
  },
  stockText: {
    fontSize: 11.5,
    fontWeight: '700',
  },
  inStockText: {
    color: COLORS.success,
  },
  outStockText: {
    color: COLORS.danger,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: COLORS.textMain,
    lineHeight: 28,
    marginBottom: 8,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  ratingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  reviewsCount: {
    fontSize: 13,
    color: COLORS.textMuted,
  },
  priceBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
    marginBottom: 16,
  },
  price: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  originalPrice: {
    fontSize: 16,
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  discountPill: {
    backgroundColor: COLORS.accentLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  discountText: {
    color: COLORS.accent,
    fontSize: 12,
    fontWeight: '800',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  description: {
    fontSize: 14.5,
    color: COLORS.textMuted,
    lineHeight: 22,
    marginBottom: 20,
  },
  qtySection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  qtyLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  qtyControls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgMuted,
    borderRadius: 12,
    padding: 4,
    gap: 12,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 9,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyValue: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMain,
    minWidth: 24,
    textAlign: 'center',
  },
  adminBar: {
    flexDirection: 'row',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    marginBottom: 10,
  },
  editBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: COLORS.primaryLight,
    backgroundColor: COLORS.primaryLight,
  },
  editBtnText: {
    color: COLORS.primary,
    fontWeight: '700',
    fontSize: 13.5,
  },
  deleteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#fecaca',
    backgroundColor: COLORS.dangerLight,
  },
  deleteBtnText: {
    color: COLORS.danger,
    fontWeight: '700',
    fontSize: 13.5,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 16,
  },
  bottomPrice: {},
  bottomPriceLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '600',
  },
  bottomPriceVal: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  addCartBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  addCartBtnSuccess: {
    backgroundColor: COLORS.success,
  },
  addCartBtnDisabled: {
    backgroundColor: COLORS.textDim,
  },
  addCartBtnText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
