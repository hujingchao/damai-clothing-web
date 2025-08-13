<script>
export default {
  name: 'PopoverMenuItemItem',
  functional: true,
  props: {
    icon: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      default: ''
    }
  },
  render(h, context) {
    const { icon, title } = context.props
    const vnodes = []

    if (icon) {
      if (icon.includes('el-icon')) {

        if (title) {
          vnodes.push(<div class={['myCursor']}><i class={[icon, 'sub-el-icon', 'mymargin-right']} /><span class={['title']}>{(title)}</span></div>)
        } else {
          vnodes.push(<i class={[icon, 'sub-el-icon', 'mymargin-right', 'myCursor']} />)
        }
      } else {
        if (title) {
          vnodes.push(<div class={['myCursor']}><svg-icon class={['mymargin-right']} icon-class={icon} /><span class={['title']}>{(title)}</span></div>)
        } else {
          vnodes.push(<svg-icon class={['mymargin-right', 'myCursor']} icon-class={icon} />)
        }
      }
    }

    // if (title) {
    //   vnodes.push(<span class={['title', 'myCursor']}>{(title)}</span>)
    // }
    return vnodes
  }
}
</script>

<style lang='scss' scoped>
@import '@/styles/variables.scss';
.sub-el-icon {
  color: currentColor;
  width: 1em;
  height: 1em;
}
.mymargin-right {
  margin-right: 4px;
}
.title {
  // color: $menuText;
}
.myCursor {
  color: $menuText;
}
.myCursor:hover {
  cursor: pointer;
  color: $menuActiveText;
}
// .myCursor i:hover {
//   color: $menuActiveText;
// }
// .myCursor span:hover {
//   color: $menuActiveText;
// }
</style>
