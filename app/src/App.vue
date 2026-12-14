<template>
  <q-layout view="hHh lpR fFf">
    <q-header class="bg-primary text-white">
      <q-toolbar><q-toolbar-title>Кадровый учёт</q-toolbar-title></q-toolbar>
    </q-header>
    <q-page-container>
      <q-page class="q-pa-lg">
        <div class="text-h5 q-mb-md">Справочники</div>
        <q-tabs v-model="resource" class="text-primary" align="left">
          <q-tab name="organizations" label="Организации" />
          <q-tab name="departments" label="Отделы" />
          <q-tab name="positions" label="Должности" />
        </q-tabs>
        <q-separator />
        <div class="row q-gutter-sm q-my-md">
          <q-input v-model="name" label="Наименование" dense outlined @keyup.enter="save" />
          <q-input v-if="resource !== 'positions'" v-model="comment" label="Комментарий" dense outlined />
          <q-btn color="primary" label="Добавить" :disable="!name.trim()" @click="save" />
        </div>
        <q-banner v-if="error" class="bg-red-1 text-negative q-mb-md">{{ error }}</q-banner>
        <q-list bordered separator>
          <q-item v-for="row in rows" :key="row.id">
            <q-item-section>
              <q-item-label>{{ row.name }}</q-item-label>
              <q-item-label v-if="row.comment" caption>{{ row.comment }}</q-item-label>
            </q-item-section>
            <q-item-section side><q-btn flat round icon="delete" color="negative" @click="remove(row.id)" /></q-item-section>
          </q-item>
          <q-item v-if="rows.length === 0"><q-item-section class="text-grey">Нет записей</q-item-section></q-item>
        </q-list>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

interface Row { id: number; name: string; comment?: string | null }
const resource = ref('organizations');
const rows = ref<Row[]>([]);
const name = ref('');
const comment = ref('');
const error = ref('');
const api = import.meta.env.VITE_API_URL ?? '/api';

async function load() {
  error.value = '';
  try {
    const response = await fetch(`${api}/${resource.value}`);
    if (!response.ok) throw new Error('Не удалось загрузить список');
    rows.value = await response.json();
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
async function save() {
  try {
    const response = await fetch(`${api}/${resource.value}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: name.value.trim(), comment: comment.value.trim() || null }),
    });
    if (!response.ok) throw new Error('Не удалось создать запись');
    name.value = ''; comment.value = ''; await load();
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
async function remove(id: number) {
  try {
    const response = await fetch(`${api}/${resource.value}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Не удалось удалить запись');
    await load();
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
watch(resource, load);
onMounted(load);
</script>
