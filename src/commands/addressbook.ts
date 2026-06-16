import inquirer from 'inquirer';
import chalk from 'chalk';
import { Address, AddressBookEntry } from '../types';
import {
  loadAddressBook,
  addAddressBookEntry,
  updateAddressBookEntry,
  deleteAddressBookEntry,
  clearAddressBook,
} from '../utils/storage';

function formatAddressDisplay(entry: AddressBookEntry): string {
  const { alias, address } = entry;
  return `${alias} - ${address.name} ${address.phone} | ${address.province}${address.city}${address.district}${address.detail}`;
}

async function promptAddressInfo(defaultValue?: Address): Promise<Address> {
  const answers = await inquirer.prompt([
    { type: 'input', name: 'name', message: '姓名:', default: defaultValue?.name, validate: v => v.trim() ? true : '请输入姓名' },
    { type: 'input', name: 'phone', message: '电话:', default: defaultValue?.phone, validate: v => /^1\d{10}$/.test(v.trim()) ? true : '请输入有效的11位手机号' },
    { type: 'input', name: 'province', message: '省份:', default: defaultValue?.province, validate: v => v.trim() ? true : '请输入省份' },
    { type: 'input', name: 'city', message: '城市:', default: defaultValue?.city, validate: v => v.trim() ? true : '请输入城市' },
    { type: 'input', name: 'district', message: '区/县:', default: defaultValue?.district, validate: v => v.trim() ? true : '请输入区/县' },
    { type: 'input', name: 'detail', message: '详细地址:', default: defaultValue?.detail, validate: v => v.trim() ? true : '请输入详细地址' },
  ]);
  return {
    name: answers.name.trim(),
    phone: answers.phone.trim(),
    province: answers.province.trim(),
    city: answers.city.trim(),
    district: answers.district.trim(),
    detail: answers.detail.trim(),
  };
}

async function handleAdd(): Promise<void> {
  console.log(chalk.cyan('\n--- 新增地址 ---\n'));
  const { alias } = await inquirer.prompt([
    { type: 'input', name: 'alias', message: '地址别名（如：公司、家、仓库）:', validate: v => v.trim() ? true : '请输入别名' },
  ]);
  const address = await promptAddressInfo();
  addAddressBookEntry(alias.trim(), address);
  console.log(chalk.green('\n地址已添加到地址簿!'));
}

async function handleEdit(): Promise<void> {
  const entries = loadAddressBook();
  if (entries.length === 0) {
    console.log(chalk.yellow('\n地址簿为空。'));
    return;
  }

  const choices = entries.map(e => ({
    name: formatAddressDisplay(e),
    value: e.id,
  }));
  choices.push({ name: chalk.gray('返回'), value: 'back' });

  const { selectedId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedId',
      message: '请选择要编辑的地址:',
      choices,
    },
  ]);

  if (selectedId === 'back') return;

  const entry = entries.find(e => e.id === selectedId)!;
  console.log(chalk.cyan('\n--- 编辑地址 ---\n'));
  const { alias } = await inquirer.prompt([
    { type: 'input', name: 'alias', message: '地址别名:', default: entry.alias, validate: v => v.trim() ? true : '请输入别名' },
  ]);
  const address = await promptAddressInfo(entry.address);
  updateAddressBookEntry(entry.id, alias.trim(), address);
  console.log(chalk.green('\n地址已更新!'));
}

async function handleDelete(): Promise<void> {
  const entries = loadAddressBook();
  if (entries.length === 0) {
    console.log(chalk.yellow('\n地址簿为空。'));
    return;
  }

  const choices = entries.map(e => ({
    name: formatAddressDisplay(e),
    value: e.id,
  }));
  choices.push({ name: chalk.gray('返回'), value: 'back' });

  const { selectedId } = await inquirer.prompt([
    {
      type: 'list',
      name: 'selectedId',
      message: '请选择要删除的地址:',
      choices,
    },
  ]);

  if (selectedId === 'back') return;

  const { confirm } = await inquirer.prompt([
    { type: 'confirm', name: 'confirm', message: '确定要删除该地址吗？', default: false },
  ]);

  if (confirm) {
    deleteAddressBookEntry(selectedId);
    console.log(chalk.green('\n地址已删除。'));
  } else {
    console.log(chalk.gray('\n已取消。'));
  }
}

async function handleClear(): Promise<void> {
  const { confirm } = await inquirer.prompt([
    { type: 'confirm', name: 'confirm', message: '确定要清空地址簿吗？此操作不可恢复。', default: false },
  ]);
  if (confirm) {
    clearAddressBook();
    console.log(chalk.green('\n地址簿已清空。'));
  } else {
    console.log(chalk.gray('\n已取消。'));
  }
}

export async function addressBookCommand(): Promise<void> {
  while (true) {
    console.log(chalk.bold.magenta('\n========================================'));
    console.log(chalk.bold.magenta('       地址簿管理'));
    console.log(chalk.bold.magenta('========================================\n'));

    const entries = loadAddressBook();
    if (entries.length === 0) {
      console.log(chalk.yellow('地址簿为空。\n'));
    } else {
      console.log(chalk.cyan(`共 ${entries.length} 条地址:\n`));
      entries.forEach((entry, idx) => {
        console.log(chalk.white(`  ${idx + 1}. `) + formatAddressDisplay(entry));
      });
      console.log('');
    }

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: '请选择操作:',
        choices: [
          { name: '新增地址', value: 'add' },
          { name: '编辑地址', value: 'edit' },
          { name: '删除地址', value: 'delete' },
          { name: '清空地址簿', value: 'clear' },
          { name: '返回主菜单', value: 'back' },
        ],
      },
    ]);

    switch (action) {
      case 'add':
        await handleAdd();
        break;
      case 'edit':
        await handleEdit();
        break;
      case 'delete':
        await handleDelete();
        break;
      case 'clear':
        await handleClear();
        break;
      case 'back':
        return;
    }
  }
}
