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
          <q-select v-if="resource === 'departments'" v-model="organizationId" :options="organizations"
            option-label="name" option-value="id" emit-value map-options label="Организация" dense outlined />
          <q-select v-if="resource === 'departments'" v-model="parentId" :options="parentOptions"
            option-label="name" option-value="id" emit-value map-options clearable label="Родительский отдел" dense outlined />
          <q-btn color="primary" :label="editId ? 'Сохранить' : 'Добавить'"
            :disable="!name.trim() || (resource === 'departments' && !organizationId)" @click="save" />
          <q-btn v-if="editId" flat label="Отмена" @click="cancelEdit" />
        </div>
        <q-banner v-if="error" class="bg-red-1 text-negative q-mb-md">{{ error }}</q-banner>
        <q-list bordered separator>
          <q-item v-for="row in rows" :key="row.id">
            <q-item-section>
              <q-item-label>{{ row.name }}</q-item-label>
              <q-item-label v-if="row.comment" caption>{{ row.comment }}</q-item-label>
            </q-item-section>
            <q-item-section side>
              <div class="row no-wrap">
                <q-btn flat round icon="edit" color="primary" @click="edit(row)" />
                <q-btn flat round icon="delete" color="negative" @click="remove(row.id)" />
              </div>
            </q-item-section>
          </q-item>
          <q-item v-if="rows.length === 0"><q-item-section class="text-grey">Нет записей</q-item-section></q-item>
        </q-list>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';

interface Row {
  id: number; name: string; comment?: string | null;
  organization_id?: number; parent_id?: number | null;
}
const resource = ref('organizations');
const rows = ref<Row[]>([]);
const organizations = ref<Row[]>([]);
const name = ref('');
const comment = ref('');
const organizationId = ref<number | null>(null);
const parentId = ref<number | null>(null);
const editId = ref<number | null>(null);
const error = ref('');
const api = import.meta.env.VITE_API_URL ?? '/api';
const parentOptions = ref<Row[]>([]);

async function loadDepartmentOptions() {
  const [orgResponse, deptResponse] = await Promise.all([
    fetch(`${api}/organizations`), fetch(`${api}/departments`),
  ]);
  if (!orgResponse.ok || !deptResponse.ok) throw new Error('Не удалось загрузить организации и отделы');
  organizations.value = await orgResponse.json();
  parentOptions.value = await deptResponse.json();
}

async function load() {
  error.value = '';
  try {
    const response = await fetch(`${api}/${resource.value}`);
    if (!response.ok) throw new Error('Не удалось загрузить список');
    rows.value = await response.json();
    if (resource.value === 'departments') {
      await loadDepartmentOptions();
      if (organizationId.value === null && organizations.value.length) {
        organizationId.value = organizations.value[0].id;
      }
    }
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
function edit(row: Row) {
  editId.value = row.id;
  name.value = row.name;
  comment.value = row.comment ?? '';
  organizationId.value = row.organization_id ?? null;
  parentId.value = row.parent_id ?? null;
  parentOptions.value = parentOptions.value.filter((option) => option.id !== row.id);
}
function cancelEdit() {
  editId.value = null; name.value = ''; comment.value = ''; parentId.value = null;
}
async function save() {
  try {
    const body: Record<string, unknown> = {
      name: name.value.trim(),
      ...(resource.value !== 'positions' ? { comment: comment.value.trim() || null } : {}),
      ...(resource.value === 'departments' ? { organization_id: organizationId.value, parent_id: parentId.value } : {}),
    };
    const response = await fetch(
      `${api}/${resource.value}${editId.value ? `/${editId.value}` : ''}`,
      {
        method: editId.value ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    );
    if (!response.ok) throw new Error('Не удалось сохранить запись');
    cancelEdit(); await load();
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
async function remove(id: number) {
  try {
    const response = await fetch(`${api}/${resource.value}/${id}`, { method: 'DELETE' });
    if (!response.ok) throw new Error('Не удалось удалить запись');
    await load();
  } catch (e) { error.value = e instanceof Error ? e.message : 'Ошибка API'; }
}
watch(resource, () => { cancelEdit(); load(); });
onMounted(load);
</script>
