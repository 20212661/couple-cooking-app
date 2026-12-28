<template>
  <view class="ui-card review">
    <text class="ui-h2">这顿怎么样</text>

    <view
      v-for="review in saved"
      :key="review.userId"
      class="entry"
    >
      <view class="entry-head">
        <text class="entry-who">{{ review.userId === currentUserId ? userStore.myName : userStore.partnerName }}</text>
        <text class="entry-rating">{{ ratingLabel(review.rating) }}</text>
        <text
          v-if="review.userId === currentUserId"
          class="entry-edit"
          @tap="startEdit"
        >
          修改
        </text>
      </view>
      <text
        v-if="review.content"
        class="entry-content"
      >
        {{ review.content }}
      </text>
      <image
        v-if="review.imageUrl"
        class="entry-photo"
        :src="resolveImageUrl(review.imageUrl)"
        mode="aspectFill"
      />
    </view>

    <view
      v-if="editing"
      class="form"
    >
      <view class="ratings">
        <view
          v-for="item in RATINGS"
          :key="item.value"
          class="rating"
          :class="{ active: rating === item.value }"
          @tap="rating = item.value"
        >
          <text>{{ item.label }}</text>
        </view>
      </view>
      <textarea
        v-model="content"
        class="textarea"
        maxlength="200"
        auto-height
        placeholder="写一句，以后翻到会笑的那种（选填）"
      />
      <view class="form-bottom">
        <view
          class="photo-picker"
          @tap="pickPhoto"
        >
          <image
            v-if="imageUrl"
            class="photo-image"
            :src="resolveImageUrl(imageUrl)"
            mode="aspectFill"
          />
          <image
            v-else
            class="photo-icon"
            src="/static/icon/camera.png"
            mode="aspectFit"
          />
        </view>
        <text class="ui-hint photo-hint">{{ uploading ? '上传中...' : imageUrl ? '点照片可以换一张' : '拍一张今天的饭' }}</text>
        <view
          class="ui-btn primary save-btn"
          :class="{ disabled: !rating || uploading || saving }"
          @tap="save"
        >
          <text>{{ saving ? '保存中...' : '记下来' }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { reviewOrder } from '../api/order'
import type { OrderDetail } from '../api/order'
import { resolveImageUrl } from '../api/request'
import { chooseImage, uploadImage } from '../api/upload'
import { useUserStore } from '../stores/user'
import { RATINGS, ratingLabel } from '../utils/diary'

const props = defineProps<{
  order: OrderDetail
}>()

const emit = defineEmits<{
  saved: [order: OrderDetail]
}>()

const userStore = useUserStore()
const currentUserId = computed(() => userStore.profile?.userId ?? 0)
const mine = computed(() => props.order.reviews.find((r) => r.userId === currentUserId.value))

const reopened = ref(false)
/** 还没写过时直接显示表单，写过之后点「修改」才显示 */
const editing = computed(() => !mine.value || reopened.value)
const saved = computed(() =>
  props.order.reviews.filter((r) => r.userId !== currentUserId.value || !editing.value)
)

const rating = ref(0)
const content = ref('')
const imageUrl = ref('')
const uploading = ref(false)
const saving = ref(false)

function startEdit() {
  if (!mine.value) return
  rating.value = mine.value.rating
  content.value = mine.value.content
  imageUrl.value = mine.value.imageUrl
  reopened.value = true
}

async function pickPhoto() {
  if (uploading.value) return
  const path = await chooseImage()
  if (!path) return
  uploading.value = true
  try {
    imageUrl.value = await uploadImage(path)
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '图片上传失败', icon: 'none' })
  } finally {
    uploading.value = false
  }
}

async function save() {
  if (uploading.value || saving.value) return
  if (!rating.value) {
    uni.showToast({ title: '先选一下这顿怎么样', icon: 'none' })
    return
  }
  saving.value = true
  try {
    const res = await reviewOrder(props.order.orderId, {
      rating: rating.value,
      content: content.value,
      imageUrl: imageUrl.value,
    })
    if (!res.success || !res.data) throw new Error(res.message || '保存失败')
    reopened.value = false
    emit('saved', res.data)
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '保存失败', icon: 'none' })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.entry {
  margin-top: 28rpx;
}

.entry-head {
  display: flex;
  align-items: baseline;
  gap: 16rpx;
}

.entry-who {
  font-size: 27rpx;
  font-weight: 500;
  color: var(--ink);
}

.entry-rating {
  flex: 1;
  font-size: 24rpx;
  color: var(--ink-3);
}

.entry-edit {
  padding: 8rpx 0 8rpx 24rpx;
  font-size: 24rpx;
  color: var(--ink-3);
}

.entry-content {
  display: block;
  margin-top: 8rpx;
  font-size: 29rpx;
  line-height: 1.65;
  color: var(--ink);
}

.entry-photo {
  display: block;
  width: 100%;
  height: 460rpx;
  margin-top: 20rpx;
  border-radius: var(--radius);
}

.form {
  margin-top: 28rpx;
}

.ratings {
  display: flex;
  gap: 16rpx;
}

.rating {
  flex: 1;
  font-size: 27rpx;
  line-height: 76rpx;
  text-align: center;
  color: var(--ink-2);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.rating.active {
  font-weight: 500;
  color: var(--on-primary);
  background-color: var(--primary);
  border-color: var(--primary);
}

.textarea {
  box-sizing: border-box;
  width: 100%;
  min-height: 140rpx;
  padding: 24rpx;
  margin-top: 20rpx;
  font-size: 28rpx;
  line-height: 1.6;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: var(--radius);
}

.form-bottom {
  display: flex;
  align-items: center;
  gap: 20rpx;
  margin-top: 20rpx;
}

.photo-picker {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 96rpx;
  height: 96rpx;
  overflow: hidden;
  background-color: var(--fill);
  border-radius: var(--radius);
}

.photo-image {
  width: 100%;
  height: 100%;
}

.photo-icon {
  width: 48rpx;
  height: 48rpx;
}

.photo-hint {
  flex: 1;
  min-width: 0;
}
</style>
