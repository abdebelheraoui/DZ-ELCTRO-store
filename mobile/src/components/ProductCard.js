// ==========================================
// PRODUCT CARD COMPONENT (Mobile)
// ==========================================

import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import { formatCurrency, getDiscountPercent } from '../utils/formatters';
import { useCart } from '../context/CartContext';

export const ProductCard = ({ product, onPress }) => {
  const { favorites, toggleFavorite, addToCart } = useCart();
  const [addedRecently, setAddedRecently] = useState(false);

  const productId = product._id || product.id;
  const isFavorited = favorites.includes(productId);
  const discountPercent = getDiscountPercent(product.price, product.originalPrice);

  const handleAdd = () => {
    if (!product.inStock) return;
    addToCart(product, 1);
    setAddedRecently(true);
    setTimeout(() => setAddedRecently(false), 1200);
  };

  return (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.88}
      onPress={onPress}
    >
      {/* Image & Badges */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.image }}
          style={styles.image}
          resizeMode="cover"
        />

        {!!product.tag && (
          <View style={styles.tagBadge}>
            <Text style={styles.tagText} numberOfLines={1}>
              {product.tag}
            </Text>
          </View>
        )}

        {discountPercent !== null && (
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discountPercent}%</Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.favBtn, isFavorited && styles.favBtnActive]}
          onPress={() => toggleFavorite(productId)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Ionicons
            name={isFavorited ? 'heart' : 'heart-outline'}
            size={16}
            color={isFavorited ? COLORS.accent : COLORS.textMuted}
          />
        </TouchableOpacity>
      </View>

      {/* Details */}
      <View style={styles.info}>
        <Text style={styles.category} numberOfLines={1}>
          {product.category}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.name}
        </Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <Ionicons name="star" size={13} color={COLORS.warning} />
          <Text style={styles.ratingScore}>{product.rating ?? 0}</Text>
          <Text style={styles.ratingCount}>({product.reviewsCount ?? 0})</Text>
        </View>

        {/* Price + Add Button */}
        <View style={styles.footer}>
          <View style={styles.priceWrap}>
            <Text style={styles.price}>{formatCurrency(product.price)}</Text>
            {!!product.originalPrice && product.originalPrice > product.price && (
              <Text style={styles.originalPrice}>
                {formatCurrency(product.originalPrice)}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={[
              styles.addBtn,
              addedRecently && styles.addBtnAdded,
              !product.inStock && styles.addBtnDisabled,
            ]}
            onPress={handleAdd}
            disabled={!product.inStock}
          >
            <Ionicons
              name={addedRecently ? 'checkmark' : 'cart-outline'}
              size={15}
              color={COLORS.white}
            />
            <Text style={styles.addBtnText}>
              {!product.inStock ? 'Out' : addedRecently ? 'Added' : 'Add'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.bgCard,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  imageContainer: {
    position: 'relative',
    width: '100%',
    height: 145,
    backgroundColor: COLORS.bgMuted,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  tagBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    maxWidth: '65%',
  },
  tagText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '700',
  },
  discountBadge: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 6,
  },
  discountText: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: '800',
  },
  favBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  favBtnActive: {
    backgroundColor: COLORS.accentLight,
  },
  info: {
    padding: 11,
    flex: 1,
    justifyContent: 'space-between',
  },
  category: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.primary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 3,
  },
  title: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.textMain,
    lineHeight: 18,
    minHeight: 36,
    marginBottom: 6,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  ratingScore: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  ratingCount: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 6,
  },
  priceWrap: {
    flex: 1,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  originalPrice: {
    fontSize: 11,
    color: COLORS.textDim,
    textDecorationLine: 'line-through',
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 10,
  },
  addBtnAdded: {
    backgroundColor: COLORS.success,
  },
  addBtnDisabled: {
    backgroundColor: COLORS.textDim,
  },
  addBtnText: {
    color: COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
});
