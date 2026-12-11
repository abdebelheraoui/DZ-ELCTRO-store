// ==========================================
// ADMIN PRODUCT MODAL: Create / Edit Product (Protected Admin JWT)
// ==========================================

import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api, { getErrorMessage } from '../api/axios';
import { COLORS } from '../constants/theme';

export const AdminProductModal = ({ visible, product, onClose, onSaved }) => {
  const isEditing = !!product;

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [tag, setTag] = useState('');
  const [inStock, setInStock] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (visible) {
      setName(product?.name || '');
      setCategory(product?.category || 'Electronics');
      setPrice(product?.price != null ? String(product.price) : '');
      setOriginalPrice(
        product?.originalPrice != null ? String(product.originalPrice) : ''
      );
      setImage(product?.image || '');
      setDescription(product?.description || '');
      setTag(product?.tag || '');
      setInStock(product?.inStock !== undefined ? product.inStock : true);
      setError('');
    }
  }, [visible, product]);

  const handleSubmit = async () => {
    if (!name.trim() || !category.trim() || !price || !image.trim() || !description.trim()) {
      setError('Please fill in all required fields (name, category, price, image, description).');
      return;
    }

    const numericPrice = Number(price);
    if (Number.isNaN(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid price.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const payload = {
        name: name.trim(),
        category: category.trim(),
        price: numericPrice,
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        image: image.trim(),
        description: description.trim(),
        tag: tag.trim(),
        inStock,
      };

      if (isEditing) {
        await api.put(`/products/${product._id}`, payload);
      } else {
        await api.post('/products', payload);
      }

      onSaved();
      onClose();
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to save product'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.backdrop}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>
              {isEditing ? 'Edit Product' : 'Add New Product'}
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={COLORS.textMuted} />
            </TouchableOpacity>
          </View>

          {!!error && (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle" size={18} color={COLORS.danger} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          )}

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>Product Name *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="e.g. Wireless Gaming Mouse"
            />

            <Text style={styles.label}>Category *</Text>
            <TextInput
              style={styles.input}
              value={category}
              onChangeText={setCategory}
              placeholder="Electronics, Audio, Accessories, Wearables"
            />

            <View style={styles.row}>
              <View style={styles.halfField}>
                <Text style={styles.label}>Price ($) *</Text>
                <TextInput
                  style={styles.input}
                  value={price}
                  onChangeText={setPrice}
                  keyboardType="decimal-pad"
                  placeholder="99.99"
                />
              </View>
              <View style={styles.halfField}>
                <Text style={styles.label}>Original Price ($)</Text>
                <TextInput
                  style={styles.input}
                  value={originalPrice}
                  onChangeText={setOriginalPrice}
                  keyboardType="decimal-pad"
                  placeholder="129.99"
                />
              </View>
            </View>

            <Text style={styles.label}>Image URL *</Text>
            <TextInput
              style={styles.input}
              value={image}
              onChangeText={setImage}
              autoCapitalize="none"
              placeholder="https://images.unsplash.com/..."
            />

            <Text style={styles.label}>Description *</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
              placeholder="Product details..."
            />

            <Text style={styles.label}>Badge Tag (optional)</Text>
            <TextInput
              style={styles.input}
              value={tag}
              onChangeText={setTag}
              placeholder="e.g. Best Seller, Hot Deal"
            />

            <View style={styles.switchRow}>
              <Text style={styles.switchLabel}>In Stock</Text>
              <Switch
                value={inStock}
                onValueChange={setInStock}
                trackColor={{ false: COLORS.border, true: COLORS.primaryLight }}
                thumbColor={inStock ? COLORS.primary : COLORS.textDim}
              />
            </View>

            <TouchableOpacity
              style={[styles.submitBtn, loading && styles.submitBtnDisabled]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={COLORS.white} />
              ) : (
                <Text style={styles.submitText}>
                  {isEditing ? 'Update Product' : 'Create Product'}
                </Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.55)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '88%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textMain,
  },
  closeBtn: {
    padding: 4,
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
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.textMain,
    marginBottom: 5,
    marginTop: 8,
  },
  input: {
    borderWidth: 1.5,
    borderColor: COLORS.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: COLORS.textMain,
    backgroundColor: COLORS.bgPage,
  },
  textArea: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  halfField: {
    flex: 1,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
    marginBottom: 8,
  },
  switchLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textMain,
  },
  submitBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 14,
    marginBottom: 16,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitText: {
    color: COLORS.white,
    fontSize: 15,
    fontWeight: '700',
  },
});
