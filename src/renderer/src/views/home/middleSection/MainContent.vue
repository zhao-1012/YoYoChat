<script setup>
import { ref, computed, onMounted } from 'vue'
import SearchBox from './SearchBox.vue'
import SearchResult from './SearchResult.vue'
import MessageList from './MessageList.vue'
import ContactList from './ContactList.vue'
import GroupList from './GroupList.vue'

const props = defineProps(['viewType'])
const emit = defineEmits(['selectItem'])

// 搜索框内容
const searchBoxContents = ref('')

// 所有聊天记录都可以通过 ID 找到，实际可接后端 API
const messageList = ref([
  {
    id: 'chat_alice',
    name: 'Alice',
    avatar: 'https://i.pravatar.cc/150?img=5',
    lastMessage: '明天一起出门？',
    type: 'private'
  },
  {
    id: 'chat_bob',
    name: 'Bob',
    avatar: 'https://i.pravatar.cc/150?img=6',
    lastMessage: '收到，我马上来。',
    type: 'private'
  },
  {
    id: 'group_vue',
    name: 'Vue开发组',
    avatar: 'https://api.dicebear.com/6.x/identicon/svg?seed=Vue',
    lastMessage: '大家上线合个影~',
    type: 'group'
  },
  {
    id: 'group_game',
    name: '游戏交流群',
    avatar: 'https://api.dicebear.com/6.x/identicon/svg?seed=Game',
    lastMessage: '今晚开黑吗？',
    type: 'group'
  }
])
const contactList = ref([
  {
    id: 1,
    title: '特别关心',
    count: 3,
    isShow: false,
    contact: [
      {
        id: 1,
        remark: '张三',
        nickName: '用户10001',
        avatarUrl: 'https://i.pravatar.cc/150?img=5',
        onlineState: false
      },
      {
        id: 2,
        remark: '李四',
        nickName: '用户10002',
        avatarUrl: 'https://i.pravatar.cc/150?img=6',
        onlineState: true
      },
      {
        id: 3,
        remark: '',
        nickName: '用户10003',
        avatarUrl: 'https://i.pravatar.cc/150?img=7',
        onlineState: false
      }
    ]
  },
  {
    id: 2,
    title: '分组1',
    count: 6,
    isShow: false,
    contact: [
      {
        id: 1,
        remark: '张三',
        nickName: '用户10001',
        avatarUrl: 'https://i.pravatar.cc/150?img=8',
        onlineState: false
      },
      {
        id: 2,
        remark: '李四',
        nickName: '用户10002',
        avatarUrl: 'https://i.pravatar.cc/150?img=5',
        onlineState: true
      },
      {
        id: 4,
        remark: '小六',
        nickName: '用户10004',
        avatarUrl: 'https://i.pravatar.cc/150?img=6',
        onlineState: false
      },
      {
        id: 5,
        remark: '',
        nickName: '用户10005',
        avatarUrl: 'https://i.pravatar.cc/150?img=7',
        onlineState: true
      },
      {
        id: 6,
        remark: '',
        nickName: '用户10006',
        avatarUrl: 'https://i.pravatar.cc/150?img=8',
        onlineState: false
      },
      {
        id: 7,
        remark: '小七',
        nickName: '用户10007',
        avatarUrl: 'https://i.pravatar.cc/150?img=5',
        onlineState: true
      }
    ]
  },
  {
    id: 3,
    title: '分组2',
    count: 10,
    isShow: false,
    contact: [
      {
        id: 3,
        remark: '',
        nickName: '用户10003',
        avatarUrl: 'https://i.pravatar.cc/150?img=6',
        onlineState: false
      },
      {
        id: 8,
        remark: '老八',
        nickName: '用户10008',
        avatarUrl: 'https://i.pravatar.cc/150?img=7',
        onlineState: false
      },
      {
        id: 9,
        remark: '',
        nickName: '用户10009',
        avatarUrl: 'https://i.pravatar.cc/150?img=8',
        onlineState: true
      },
      {
        id: 10,
        remark: '老十',
        nickName: '用户10010',
        avatarUrl: 'https://i.pravatar.cc/150?img=5',
        onlineState: true
      },
      {
        id: 11,
        remark: '',
        nickName: '用户10011',
        avatarUrl: 'https://i.pravatar.cc/150?img=6',
        onlineState: true
      },
      {
        id: 12,
        remark: '十二',
        nickName: '用户10012',
        avatarUrl: 'https://i.pravatar.cc/150?img=7',
        onlineState: false
      },
      {
        id: 13,
        remark: '',
        nickName: '用户10013',
        avatarUrl: 'https://i.pravatar.cc/150?img=8',
        onlineState: true
      },
      {
        id: 14,
        remark: '十四',
        nickName: '用户10014',
        avatarUrl: 'https://i.pravatar.cc/150?img=5',
        onlineState: false
      },
      {
        id: 15,
        remark: '',
        nickName: '用户10015',
        avatarUrl: 'https://i.pravatar.cc/150?img=6',
        onlineState: true
      },
      {
        id: 16,
        remark: '十六',
        nickName: '用户10016',
        avatarUrl: 'https://i.pravatar.cc/150?img=7',
        onlineState: false
      }
    ]
  }
])

const groupList = ref([
  {
    id: 1,
    title: '我创建的群聊',
    isShow: false,
    group: [
      { id: 1, groupName: '创建的群1', groupAvatar: 'https://i.pravatar.cc/150?img=5' },
      { id: 2, groupName: '创建的群2', groupAvatar: 'https://i.pravatar.cc/150?img=6' }
    ]
  },
  { id: 2,
    title: '我管理的群聊',
    isShow: false,
    group: [
      { id: 3, groupName: '管理的群1', groupAvatar: 'https://i.pravatar.cc/150?img=7' },
      { id: 4, groupName: '管理的群2', groupAvatar: 'https://i.pravatar.cc/150?img=8' },
      { id: 5, groupName: '管理的群3', groupAvatar: 'https://i.pravatar.cc/150?img=5' },
      { id: 6, groupName: '管理的群4', groupAvatar: 'https://i.pravatar.cc/150?img=6' }
    ]
  },
  {
    id: 3,
    title: '我加入的群聊',
    isShow: false,
    group: [
      { id: 7, groupName: '加入的群1', groupAvatar: 'https://i.pravatar.cc/150?img=7' },
      { id: 8, groupName: '加入的群2', groupAvatar: 'https://i.pravatar.cc/150?img=8' },
      { id: 9, groupName: '加入的群3', groupAvatar: 'https://i.pravatar.cc/150?img=5' },
      { id: 10, groupName: '加入的群4', groupAvatar: 'https://i.pravatar.cc/150?img=6' },
      { id: 11, groupName: '加入的群5', groupAvatar: 'https://i.pravatar.cc/150?img=7' },
      { id: 12, groupName: '加入的群6', groupAvatar: 'https://i.pravatar.cc/150?img=8' }
    ]
  }
])

const selectItem = (item) => {
  emit('selectItem', item)
}
onMounted(() => {
  console.log('中间组件加载完毕')
})

// 搜索结果，模糊匹配
const searchResults = () => {

}
</script>

<template>
  <div class="main-content">
    <!--  顶部搜索区：搜索框组件  -->
    <SearchBox v-model="searchBoxContents" />

    <!-- 底部内容区：根据条件显示搜索结果、消息列表、联系人列表、群组列表 -->
    <transition name="fade" mode="out-in">
      <div :key="searchBoxContents ? 'search' : viewType">
        <!-- 如果不为空则显示搜索结果 -->
        <template v-if="searchBoxContents">
          <!--  搜索结果组件  -->
          <SearchResult :results="searchResults" @selectItem="selectItem" />
        </template>

        <!-- 如果为空根据菜单栏显示对应的组件 -->
        <template v-else>
          <!-- 消息列表组件 -->
          <MessageList
            v-if="viewType === 'message'"
            :messages="messageList"
            :keyword="searchBoxContents"
            @selectItem="selectItem"
          />

          <!-- 联系人列表组件 -->
          <ContactList
            v-if="viewType === 'contact'"
            :contacts="contactList"
            :keyword="searchBoxContents"
            @selectItem="selectItem"
          />

          <!-- 群组列表组件 -->
          <GroupList
            v-if="viewType === 'group'"
            :groups="groupList"
            :keyword="searchBoxContents"
            @selectItem="selectItem"
          />
        </template>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.main-content {
  width: 250px;
}

/* 过渡效果 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
