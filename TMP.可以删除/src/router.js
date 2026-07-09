import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('./views/Home.vue')
  },
  {
    path: '/add-expense',
    name: 'AddExpense',
    component: () => import('./views/AddExpense.vue')
  },
  {
    path: '/add-income',
    name: 'AddIncome',
    component: () => import('./views/AddIncome.vue')
  },
  {
    path: '/record/:id',
    name: 'RecordDetail',
    component: () => import('./views/RecordDetail.vue')
  },
  {
    path: '/statistics',
    name: 'Statistics',
    component: () => import('./views/Statistics.vue')
  },
  {
    path: '/search',
    name: 'Search',
    component: () => import('./views/Search.vue')
  },
  {
    path: '/settings',
    name: 'Settings',
    component: () => import('./views/Settings.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
