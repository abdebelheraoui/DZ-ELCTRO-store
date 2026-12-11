// ==========================================
// CART SCREEN: Cart Management & Order Placement (Name + Phone)
// ==========================================

import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/axios';
import { COLORS } from '../constants/theme';
import { formatCurrency } from '../utils/formatters';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export const CartScreen = ({ navigation }) => {
  const {
    cartItems,
    totalItems,
    subtotal,
    tax,
    shipping,
    grandTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();
  const { user } = useAuth();

  const [checkoutVisible, setCheckoutVisible] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  const openCheckoutModal = () => {
    setCustomerName(user?.name || '');
    setCheckoutError('');
    setCheckoutVisible(true);
  };

  const handlePlaceOrder = async () => {
    setCheckoutError('');

    if (!customerName.trim()) {
      setCheckoutError('Please enter your full name.');
      return;
    }
    if (!customerPhone.trim() || customerPhone.trim().length < 6) {
      setCheckoutError('Please enter a valid phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
      };

      const { data } = await api.post('/orders', payload);

      setCheckoutVisible(false);
      setCustomerPhone('');
      clearCart();

      Alert.alert(
        'Order Placed!',
        `Thank you, ${data.customerName}! Your order #${data._id.slice(-6).toUpperCase()} (${formatCurrency(
          data.total
        )}) has been sent to the store.`,
        [{ text: 'OK' }]
      );
    } catch (err) {
      setCheckoutError(getErrorMessage(err, 'Failed to place order'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="bag-handle" size={22} color={COLORS.primary} />
          <Text style={styles.headerTitle}>Your Cart</Text>
          <View style={styles.countPill}>
            <Text style={styles.countPillText}>{totalItems}</Text>
          </View>
        </View>

        {cartItems.length > 0 && (
          <TouchableOpacity onPress={clearCart}>
            <Text style={styles.clearLink}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {cartItems.length === 0 ? (
        <View style={styles.emptyState}>
          <View style={styles.emptyIconWrap}>
            <Ionicons name="bag-outline" size={44} color={COLORS.primary} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySub}>
            Looks like you haven&apos;t added any electronics to your cart yet.
          </Text>
          <TouchableOpacity
            style={styles.shopBtn}
            onPress={() => navigation.navigate('ShopTab')}
          >
            <Text style={styles.shopBtnText}>Start Shopping</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <FlatList
            data={cartItems}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View style={styles.cartItem}>
                <Image source={{ uri: item.image }} style={styles.itemImage} />
                <View style={styles.itemDetails}>
                  <View style={styles.itemTop}>
                    <Text style={styles.itemTitle} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <TouchableOpacity
                      onPress={() => removeFromCart(item.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                      <Ionicons name="trash-outline" size={18} color={COLORS.danger} />
                    </TouchableOpacity>
                  </View>

                  <Text style={styles.itemPrice}>
                    {formatCurrency(item.price)}
                  </Text>

                  <View style={styles.itemBottom}>
                    <View style={styles.qtyWrap}>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.id, -1)}
                      >
                        <Ionicons name="remove" size={15} color={COLORS.textMain} />
                      </TouchableOpacity>
                      <Text style={styles.qtyText}>{item.quantity}</Text>
                      <TouchableOpacity
                        style={styles.qtyBtn}
                        onPress={() => updateQuantity(item.id, 1)}
                      >
                        <Ionicons name="add" size={15} color={COLORS.textMain} />
                      </TouchableOpacity>
                    </View>

                    <Text style={styles.lineTotal}>
                      {formatCurrency(item.price * item.quantity)}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          />

          {/* Summary Footer */}
          <View style={styles.summaryCard}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryVal}>{formatCurrency(subtotal)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Shipping</Text>
              <Text style={styles.summaryVal}>
                {shipping === 0 ? 'FREE' : formatCurrency(shipping)}
              </Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Estimated Tax (8%)</Text>
              <Text style={styles.summaryVal}>{formatCurrency(tax)}</Text>
            </View>

            {shipping > 0 && (
              <Text style={styles.shippingHint}>
                Add {formatCurrency(100 - subtotal)} more for FREE shipping!
              </Text>
            )}

            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>Total</Text>
              <Text style={styles.totalAmount}>
                {formatCurrency(grandTotal)}
              </Text>
            </View>

            <TouchableOpacity style={styles.checkoutBtn} onPress={openCheckoutModal}>
              <Text style={styles.checkoutText}>Place Order</Text>
              <Ionicons name="arrow-forward" size={18} color={COLORS.white} />
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* Checkout Modal: Name + Phone */}
      <Modal visible={checkoutVisible} animationType="slide" transparent>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalBackdrop}
        >
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Complete Your Order</Text>
              <TouchableOpacity onPress={() => setCheckoutVisible(false)}>
                <Ionicons name="close" size={22} color={COLORS.textMuted} />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalSubtitle}>
              Enter your name and phone number so our team can confirm delivery.
            </Text>

            {!!checkoutError && (
              <View style={styles.errorBox}>
                <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
                <Text style={styles.errorText}>{checkoutError}</Text>
              </View>
            )}

            <Text style={styles.fieldLabel}>Full Name *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="e.g. Karim Benali"
                placeholderTextColor={COLORS.textDim}
                value={customerName}
                onChangeText={setCustomerName}
              />
            </View>

            <Text style={styles.fieldLabel}>Phone Number *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="call-outline" size={18} color={COLORS.textMuted} />
              <TextInput
                style={styles.input}
                placeholder="e.g. 0550 12 34 56"
                placeholderTextColor={COLORS.textDim}
                value={customerPhone}
                onChangeText={setCustomerPhone}
                keyboardType="phone-pad"
              />
            </View>

            <View style={styles.orderMiniSummary}>
              <Text style={styles.miniSummaryText}>
                {totalItems} {totalItems === 1 ? 'item' : 'items'} • Total:
              </Text>
              <Text style={styles.miniSummaryPrice}>
                {formatCurrency(grandTotal)}
              </Text>
            </View>

            <TouchableOpacity
              style={[styles.confirmOrderBtn, submitting && styles.btnDisabled]}
              onPress={handlePlaceOrder}
              disabled={submitting}
            >
              {submitting ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <>
                  <Ionicons name="checkmark-circle-outline" size={20} color={COLORS.white} />
                  <Text style={styles.confirmOrderText}>Confirm Order</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bgPage,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  countPill: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 9,
    paddingVertical: 2,
    borderRadius: 999,
  },
  countPillText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  clearLink: {
    color: COLORS.danger,
    fontSize: 13.5,
    fontWeight: '700',
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  emptyIconWrap: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
    marginBottom: 6,
  },
  emptySub: {
    fontSize: 14,
    color: COLORS.textMuted,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  shopBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 22,
    paddingVertical: 13,
    borderRadius: 12,
  },
  shopBtnText: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 15,
  },
  listContent: {
    padding: 14,
    gap: 10,
  },
  cartItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 12,
  },
  itemImage: {
    width: 82,
    height: 82,
    borderRadius: 10,
    backgroundColor: COLORS.bgMuted,
  },
  itemDetails: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  itemTitle: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  itemPrice: {
    fontSize: 12.5,
    color: COLORS.textMuted,
    marginTop: 2,
  },
  itemBottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  qtyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bgMuted,
    borderRadius: 8,
    padding: 2,
    gap: 10,
  },
  qtyBtn: {
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    fontSize: 13.5,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  lineTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 18,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontSize: 13.5,
    color: COLORS.textMuted,
  },
  summaryVal: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textMain,
  },
  shippingHint: {
    fontSize: 12,
    color: COLORS.primary,
    fontWeight: '600',
    marginVertical: 4,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 10,
    marginTop: 6,
    marginBottom: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  totalAmount: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.primary,
  },
  checkoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 14,
  },
  checkoutText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '700',
  },
  // Checkout Modal Styles
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  modalSubtitle: {
    fontSize: 13.5,
    color: COLORS.textMuted,
    marginBottom: 16,
    lineHeight: 19,
  },
  errorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.dangerLight,
    padding: 10,
    borderRadius: 10,
    marginBottom: 12,
  },
  errorText: {
    flex: 1,
    color: COLORS.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 6,
    marginTop: 6,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 46,
    backgroundColor: COLORS.bgPage,
    gap: 8,
    marginBottom: 8,
  },
  input: {
    flex: 1,
    fontSize: 14.5,
    color: COLORS.textMain,
  },
  orderMiniSummary: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 10,
    marginBottom: 14,
  },
  miniSummaryText: {
    fontSize: 13.5,
    fontWeight: '700',
    color: COLORS.primaryDark,
  },
  miniSummaryPrice: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.primary,
  },
  confirmOrderBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.success,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 10,
  },
  btnDisabled: {
    opacity: 0.7,
  },
  confirmOrderText: {
    color: COLORS.white,
    fontSize: 15.5,
    fontWeight: '700',
  },
});
