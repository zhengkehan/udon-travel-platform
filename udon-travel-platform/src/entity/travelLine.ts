import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity({ name: 'travel_line' })
export class TravelLine {
  @PrimaryGeneratedColumn('uuid', { comment: '线路ID' })
  id: string;

  @Column({ type: 'varchar', length: 128, comment: '线路名称' })
  name: string;

  @Column({ type: 'text', nullable: true, comment: '线路描述' })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '成人票价' })
  adultPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '儿童票价' })
  childPrice: number;

  @Column({ type: 'int', default: 0, comment: '剩余库存' })
  stock: number;

  @Column({ type: 'date', nullable: true, comment: '出发日期' })
  departureDate: string;

  @Column({ type: 'varchar', length: 512, nullable: true, comment: '封面图片URL' })
  coverImage: string;

  @Column({ type: 'tinyint', default: 1, comment: '状态：0下架 1上架' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updateTime: Date;
}
