import { Body, Controller, Delete, Get, Inject, Param, Post, Put, Query, BadRequestException, NotFoundException } from '@nestjs/common';
import { Pool } from 'pg';

const tables = ['organizations', 'departments', 'positions'] as const;
type TableName = typeof tables[number];

@Controller()
export class DirectoryController {
  constructor(@Inject('PG_POOL') private readonly db: Pool) {}

  private table(value: string): TableName {
    if (!tables.includes(value as TableName)) throw new NotFoundException('Справочник не найден');
    return value as TableName;
  }

  @Get(':resource')
  async list(@Param('resource') resource: string, @Query('organization_id') organizationId?: string) {
    const table = this.table(resource);
    const values: unknown[] = [];
    let filter = 'deleted_at IS NULL';
    if (table === 'departments' && organizationId) {
      values.push(Number(organizationId));
      filter += ' AND organization_id = $1';
    }
    return (await this.db.query(`SELECT * FROM ${table} WHERE ${filter} ORDER BY id`, values)).rows;
  }

  @Get(':resource/:id')
  async get(@Param('resource') resource: string, @Param('id') id: string) {
    const table = this.table(resource);
    const result = await this.db.query(`SELECT * FROM ${table} WHERE id=$1 AND deleted_at IS NULL`, [id]);
    if (!result.rowCount) throw new NotFoundException('Запись не найдена');
    return result.rows[0];
  }

  @Post(':resource')
  async create(@Param('resource') resource: string, @Body() body: Record<string, unknown>) {
    const table = this.table(resource);
    const fields = table === 'organizations' ? ['name', 'comment']
      : table === 'departments' ? ['organization_id', 'parent_id', 'name', 'comment'] : ['name'];
    const values = fields.map((field) => body[field] ?? null);
    if (typeof body.name !== 'string' || !body.name.trim()) throw new BadRequestException('Поле name обязательно');
    const columns = fields.join(', ');
    const placeholders = fields.map((_, i) => `$${i + 1}`).join(', ');
    return (await this.db.query(`INSERT INTO ${table} (${columns}) VALUES (${placeholders}) RETURNING *`, values)).rows[0];
  }

  @Put(':resource/:id')
  async update(@Param('resource') resource: string, @Param('id') id: string, @Body() body: Record<string, unknown>) {
    const table = this.table(resource);
    const fields = table === 'organizations' ? ['name', 'comment']
      : table === 'departments' ? ['organization_id', 'parent_id', 'name', 'comment'] : ['name'];
    const values = fields.map((field) => body[field] ?? null);
    const sets = fields.map((field, i) => `${field}=$${i + 1}`).join(', ');
    const result = await this.db.query(
      `UPDATE ${table} SET ${sets}, updated_at=NOW() WHERE id=$${fields.length + 1} AND deleted_at IS NULL RETURNING *`,
      [...values, id],
    );
    if (!result.rowCount) throw new NotFoundException('Запись не найдена');
    return result.rows[0];
  }

  @Delete(':resource/:id')
  async remove(@Param('resource') resource: string, @Param('id') id: string) {
    const table = this.table(resource);
    const result = await this.db.query(
      `UPDATE ${table} SET deleted_at=NOW(), updated_at=NOW() WHERE id=$1 AND deleted_at IS NULL RETURNING id`,
      [id],
    );
    if (!result.rowCount) throw new NotFoundException('Запись не найдена');
    return { deleted: true, id: result.rows[0].id };
  }
}
