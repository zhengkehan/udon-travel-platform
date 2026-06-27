import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { TravelLine } from './travelLine';

@Entity({ name: 'order' })
export class Order {
  @PrimaryGeneratedColumn('uuid', { comment: '订单ID' })
  id: string;

  @Index('uk_order_no', { unique: true })
  @Column({ type: 'varchar', length: 32, comment: '订单编号' })
  orderNo: string;

  @Column({ type: 'char', length: 36, comment: '线路ID（外键）' })
  lineId: string;

  @Column({ type: 'char', length: 36, comment: '用户ID' })
  userId: string;

  @Column({ type: 'tinyint', comment: '票种：1成人票 2儿童票' })
  ticketType: number;

  @Column({ type: 'int', default: 1, comment: '购买数量' })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '订单总金额' })
  totalAmount: number;

  @Column({ type: 'varchar', length: 32, comment: '联系人姓名' })
  contactName: string;

  @Column({ type: 'varchar', length: 20, comment: '联系人手机号' })
  contactPhone: string;

  @Column({ type: 'tinyint', default: 0, comment: '状态：0待支付 1已支付 2已核销 3已取消' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createTime: Date;

  // ===== 关联关系 =====
  @ManyToOne(() => TravelLine)
  @JoinColumn({ name: 'lineId' })
  travelLine: TravelLine;
}
