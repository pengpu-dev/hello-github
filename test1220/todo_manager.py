# todo_manager.py - 一个简单的命令行待办事项管理器

def show_menu():
    """显示操作菜单"""
    print("\n" + "="*30)
    print(" 待办事项管理器")
    print("="*30)
    print("1. 查看所有待办事项")
    print("2. 添加新待办事项")
    print("3. 标记事项为已完成")
    print("4. 删除待办事项")
    print("5. 退出程序")
    print("="*30)

def show_todos(todos):
    """展示所有待办事项"""
    if not todos:
        print(" 当前没有任何待办事项。")
        return
    
    print("\n你的待办事项列表：")
    for index, todo in enumerate(todos, start=1):
        status = "" if todo["completed"] else ""
        print(f"{index}. {status} {todo['task']}")

def main():
    """程序主逻辑"""
    todos = []  # 存储待办事项的列表
    
    while True:
        show_menu()
        choice = input("请输入你的选择 (1-5): ").strip()
        
        if choice == '1':
            show_todos(todos)
        elif choice == '2':
            task = input("请输入新的待办事项: ").strip()
            if task:
                todos.append({"task": task, "completed": False})
                print(f" 成功添加: {task}")
            else:
                print("️ 事项内容不能为空！")
        elif choice == '3':
            show_todos(todos)
            if todos:
                try:
                    idx = int(input("请输入要标记完成的事项序号: ")) - 1
                    if 0 <= idx < len(todos):
                        todos[idx]["completed"] = True
                        print(" 已标记为完成！")
                    else:
                        print("️ 无效的序号！")
                except ValueError:
                    print("️ 请输入有效的数字！")
        elif choice == '4':
            show_todos(todos)
            if todos:
                try:
                    idx = int(input("请输入要删除的事项序号: ")) - 1
                    if 0 <= idx < len(todos):
                        removed = todos.pop(idx)
                        print(f"️ 已删除: {removed['task']}")
                    else:
                        print("️ 无效的序号！")
                except ValueError:
                    print("️ 请输入有效的数字！")
        elif choice == '5':
            print(" 感谢使用，再见！")
            break
        else:
            print("️ 无效的选择，请重新输入！")

if __name__ == "__main__":
    main()