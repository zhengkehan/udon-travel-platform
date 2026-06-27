import { Provide } from '@midwayjs/core';
import { InjectEntityModel } from '@midwayjs/typeorm';
import { Repository, Like } from 'typeorm';
import { TravelLine } from '../entity/travelLine';

@Provide()
export class LineService {
  @InjectEntityModel(TravelLine)
  lineModel: Repository<TravelLine>;

  /**
   * 小程序端 — 上架线路列表（分页 + 关键词搜索）
   */
  async list(page: number, pageSize: number, keyword?: string) {
    const where: Record<string, any> = { status: 1 };
    if (keyword) {
      where.name = Like(`%${keyword}%`);
    }

    const [list, total] = await this.lineModel.findAndCount({
      where,
      order: { createTime: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 小程序端 — 线路详情（仅上架线路）
   */
  async detail(id: string) {
    const line = await this.lineModel.findOne({
      where: { id, status: 1 },
    });

    if (!line) {
      throw new Error('线路不存在或已下架');
    }

    return line;
  }

  /**
   * 管理端 — 创建线路
   */
  async create(data: Partial<TravelLine>) {
    const line = this.lineModel.create(data);
    return await this.lineModel.save(line);
  }

  /**
   * 管理端 — 更新线路
   */
  async update(id: string, data: Partial<TravelLine>) {
    const line = await this.lineModel.findOne({ where: { id } });
    if (!line) {
      throw new Error('线路不存在');
    }

    // 只更新传入的字段
    Object.assign(line, data);
    return await this.lineModel.save(line);
  }

  /**
   * 管理端 — 删除线路
   */
  async delete(id: string) {
    const line = await this.lineModel.findOne({ where: { id } });
    if (!line) {
      throw new Error('线路不存在');
    }

    await this.lineModel.remove(line);
    return { success: true };
  }

  /**
   * 管理端 — 全部线路列表（含下架，可按状态筛选）
   */
  async adminList(
    page: number,
    pageSize: number,
    keyword?: string,
    status?: number
  ) {
    const where: Record<string, any> = {};
    if (keyword) {
      where.name = Like(`%${keyword}%`);
    }
    if (status !== undefined && status !== null) {
      where.status = status;
    }

    const [list, total] = await this.lineModel.findAndCount({
      where,
      order: { createTime: 'DESC' },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });

    return {
      list,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }
}
