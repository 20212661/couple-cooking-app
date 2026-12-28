<template>
  <view class="ui-page with-bar">
    <view
      v-if="loadState !== 'ready'"
      class="ui-state"
    >
      <text>{{ loadState === 'loading' ? '加载中...' : '菜品不存在或加载失败' }}</text>
    </view>

    <template v-else>
      <view
        class="photo"
        @tap="pickPhoto"
      >
        <image
          v-if="form.imageUrl"
          class="photo-image"
          :src="resolveImageUrl(form.imageUrl)"
          mode="aspectFill"
        />
        <template v-else>
          <image
            class="photo-icon"
            src="/static/icon/camera.png"
            mode="aspectFit"
          />
          <text class="photo-hint">{{ uploading ? '上传中...' : '添加照片（选填）' }}</text>
        </template>
        <view
          v-if="form.imageUrl"
          class="photo-remove"
          @tap.stop="form.imageUrl = ''"
        >
          <text>{{ uploading ? '上传中...' : '移除照片' }}</text>
        </view>
      </view>

      <view class="ui-card card">
        <text class="label">菜名</text>
        <input
          v-model="form.name"
          class="ui-input"
          maxlength="30"
          placeholder="例如：可乐鸡翅"
        >

        <text class="label">分类</text>
        <view class="chips">
          <view
            v-for="item in DISH_CATEGORIES"
            :key="item"
            class="chip"
            :class="{ active: form.category === item }"
            @tap="form.category = item"
          >
            <text>{{ item }}</text>
          </view>
        </view>

        <text class="label">难度</text>
        <view class="chips">
          <view
            v-for="item in DIFFICULTIES"
            :key="item"
            class="chip"
            :class="{ active: form.difficulty === item }"
            @tap="form.difficulty = item"
          >
            <text>{{ item }}</text>
          </view>
        </view>

        <text class="label">烹饪时间（分钟）</text>
        <input
          v-model="form.cookingTime"
          class="ui-input"
          type="number"
          maxlength="4"
          placeholder="例如：30"
        >

        <text class="label">简介（选填）</text>
        <input
          v-model="form.description"
          class="ui-input"
          maxlength="200"
          placeholder="一句话介绍这道菜"
        >
      </view>

      <view class="ui-card card">
        <text class="ui-h2">食材</text>
        <text class="ui-hint card-hint">下单后会按份数自动合并成买菜清单</text>
        <view
          v-for="(item, index) in form.ingredients"
          :key="item.key"
          class="row"
        >
          <input
            v-model="item.name"
            class="ui-input row-main"
            maxlength="20"
            placeholder="食材"
          >
          <input
            v-model="item.amount"
            class="ui-input row-side"
            maxlength="20"
            placeholder="用量，如 2个"
          >
          <view
            class="remove"
            @tap="form.ingredients.splice(index, 1)"
          >
            <text>×</text>
          </view>
        </view>
        <view
          class="add-row"
          @tap="addIngredient"
        >
          <text>+ 添加食材</text>
        </view>
      </view>

      <view class="ui-card card">
        <text class="ui-h2">做法</text>
        <text class="ui-hint card-hint">做饭时可以逐步勾选</text>
        <view
          v-for="(item, index) in form.steps"
          :key="item.key"
          class="row"
        >
          <text class="row-number">{{ index + 1 }}</text>
          <textarea
            v-model="item.description"
            class="textarea row-main"
            maxlength="200"
            auto-height
            placeholder="这一步做什么"
          />
          <input
            v-model="item.durationMinutes"
            class="ui-input row-minutes"
            type="number"
            maxlength="4"
            placeholder="分钟"
          >
          <view
            class="remove"
            @tap="form.steps.splice(index, 1)"
          >
            <text>×</text>
          </view>
        </view>
        <view
          class="add-row"
          @tap="addStep"
        >
          <text>+ 添加步骤</text>
        </view>
      </view>

      <view class="ui-bar">
        <view
          class="ui-btn primary grow"
          :class="{ disabled: saving || uploading }"
          @tap="handleSave"
        >
          <text>{{ saving ? '保存中...' : '保存' }}</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createDish, getDishDetail, updateDish } from '../../api/dish'
import type { DishInput } from '../../api/dish'
import { resolveImageUrl } from '../../api/request'
import { chooseImage, uploadImage } from '../../api/upload'
import { DIFFICULTIES, DISH_CATEGORIES } from '../../utils/dish'

// 数字输入框的值可能是字符串，统一在提交时转换
type NumberInput = string | number

/** 列表行没有天然的唯一标识，用自增 key 保证删除中间一行时输入框不错位 */
let nextKey = 0
const newIngredient = (name = '', amount = '') => ({ key: nextKey++, name, amount })
const newStep = (description = '', durationMinutes: NumberInput = '') => ({
  key: nextKey++,
  description,
  durationMinutes,
})

const dishId = ref(0)
const loadState = ref<'loading' | 'ready' | 'error'>('ready')
const saving = ref(false)
const uploading = ref(false)

const form = reactive({
  name: '',
  description: '',
  imageUrl: '',
  category: DISH_CATEGORIES[0],
  difficulty: DIFFICULTIES[0],
  cookingTime: '' as NumberInput,
  ingredients: [newIngredient()],
  steps: [newStep()],
})

onLoad((options) => {
  if (!options?.id) return
  uni.setNavigationBarTitle({ title: '编辑菜品' })
  dishId.value = Number(options.id)
  loadDish()
})

async function loadDish() {
  loadState.value = 'loading'
  try {
    const { data } = await getDishDetail(dishId.value)
    if (!data) {
      loadState.value = 'error'
      return
    }
    Object.assign(form, {
      name: data.name,
      description: data.description,
      imageUrl: data.imageUrl,
      category: data.category,
      difficulty: data.difficulty,
      cookingTime: data.cookingTime || '',
      ingredients: data.ingredients.map((i) => newIngredient(i.name, i.amount)),
      steps: data.steps.map((s) => newStep(s.description, s.durationMinutes || '')),
    })
    loadState.value = 'ready'
  } catch {
    loadState.value = 'error'
  }
}

async function pickPhoto() {
  if (uploading.value) return
  const filePath = await chooseImage()
  if (!filePath) return
  uploading.value = true
  try {
    form.imageUrl = await uploadImage(filePath)
  } catch (err) {
    uni.showToast({ title: err instanceof Error ? err.message : '图片上传失败', icon: 'none' })
  } finally {
    uploading.value = false
  }
}

function addIngredient() {
  form.ingredients.push(newIngredient())
}

function addStep() {
  form.steps.push(newStep())
}

/** 整理表单：忽略完全空白的行；有问题时返回提示文字 */
function buildInput(): DishInput | string {
  if (!form.name.trim()) return '请填写菜名'

  const ingredients = form.ingredients
    .map((i) => ({ name: i.name.trim(), amount: i.amount.trim() }))
    .filter((i) => i.name || i.amount)
  if (ingredients.some((i) => !i.name)) return '有食材只填了用量，请补上名称'

  const steps = form.steps
    .map((s) => ({ description: s.description.trim(), durationMinutes: Number(s.durationMinutes) || 0 }))
    .filter((s) => s.description || s.durationMinutes)
  if (steps.some((s) => !s.description)) return '有步骤只填了时间，请补上描述'

  return {
    name: form.name.trim(),
    description: form.description.trim(),
    imageUrl: form.imageUrl,
    category: form.category,
    difficulty: form.difficulty,
    cookingTime: Number(form.cookingTime) || 0,
    ingredients,
    steps,
  }
}

async function handleSave() {
  if (saving.value || uploading.value) return
  const input = buildInput()
  if (typeof input === 'string') {
    uni.showToast({ title: input, icon: 'none' })
    return
  }

  saving.value = true
  try {
    const res = dishId.value ? await updateDish(dishId.value, input) : await createDish(input)
    if (res.success && res.data) {
      // 编辑从详情页进入，返回即可；新增则打开新菜的详情
      if (dishId.value) {
        uni.navigateBack()
      } else {
        uni.redirectTo({ url: `/pages/dish/detail?id=${res.data.dishId}` })
      }
    } else {
      uni.showToast({ title: res.message || '保存失败', icon: 'none' })
    }
  } catch {
    uni.showToast({ title: '网络错误', icon: 'none' })
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.photo {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 16rpx;
  height: 340rpx;
  margin-bottom: 24rpx;
  overflow: hidden;
  background-color: var(--surface);
  border-radius: var(--radius-card);
}

.photo-image {
  width: 100%;
  height: 100%;
}

.photo-icon {
  width: 72rpx;
  height: 72rpx;
}

.photo-hint {
  font-size: 28rpx;
  color: var(--ink-2);
}

.photo-remove {
  position: absolute;
  right: 20rpx;
  bottom: 20rpx;
  padding: 12rpx 26rpx;
  font-size: 25rpx;
  color: #ffffff;
  background-color: rgba(74, 53, 38, 0.6);
  border-radius: 28rpx;
}

.card-hint {
  margin: 4rpx 0 24rpx;
}

.label {
  display: block;
  margin: 28rpx 0 12rpx;
  font-size: 26rpx;
  color: var(--ink-2);
}

.label:first-child {
  margin-top: 0;
}

.textarea {
  box-sizing: border-box;
  min-height: 88rpx;
  padding: 20rpx 24rpx;
  font-size: 28rpx;
  line-height: 42rpx;
  color: var(--ink);
  background-color: var(--fill);
  border-radius: var(--radius);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.chip {
  padding: 14rpx 32rpx;
  font-size: 26rpx;
  color: var(--ink-2);
  border: 3rpx solid var(--line);
  border-radius: 36rpx;
}

.chip.active {
  font-weight: 600;
  color: var(--on-primary);
  background-color: var(--primary-soft);
  border-color: var(--outline);
}

.row {
  display: flex;
  align-items: flex-start;
  gap: 12rpx;
  margin-bottom: 16rpx;
}

.row-main {
  flex: 1;
  min-width: 0;
  width: auto;
}

.row-side {
  width: 230rpx;
  flex-shrink: 0;
}

.row-minutes {
  width: 124rpx;
  flex-shrink: 0;
}

.row-number {
  width: 36rpx;
  flex-shrink: 0;
  font-size: 28rpx;
  font-weight: 700;
  line-height: 88rpx;
  color: var(--ink);
}

.remove {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 56rpx;
  height: 88rpx;
  margin-right: -16rpx;
  font-size: 36rpx;
  color: var(--ink-3);
}

.add-row {
  padding: 16rpx 0 0;
  font-size: 27rpx;
  font-weight: 600;
  color: var(--on-primary);
}
</style>
