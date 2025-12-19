import uniqueId from '@form-create/utils/lib/unique'
import { getInjectArg, localeOptions, localeProps } from '@/components/FormCreateDesigner/utils'

const label = '上传'
const name = 'upload'

export default {
  menu: 'custom',
  icon: 'icon-upload',
  label,
  name,
  input: true,
  event: ['change', 'remove', 'preview', 'error', 'progress', 'exceed'],
  languageKey: ['clickToUpload'],
  validate: ['array'],
  rule({ t }) {
    return {
      type: name,
      field: uniqueId(),
      title: t('com.upload.name'),
      info: '',
      $required: false,
      props: {
        action: '/api/FileStorage/Upload', // 上传地址
        data: {
          FileTree: 'FormDesign/File2'
        },
        beforeUpload:
          "$FNX://这里要进行设置headers.authorization\nconst userInfo = JSON.parse(window.localStorage.getItem('user') || '{}')\nif(!$inject.self.props.headers){\n\t$inject.self.props.headers = {}\n}\nif(userInfo.token){\n\t$inject.self.props.headers[userInfo.tokenKey] = userInfo.token\n}\n//设置请求参数\nif($inject.args){\n  $inject.self.props.data.FileName = $inject.args[0].name\n}",
        onSuccess:
          '$FNX:const res = $inject.args[0];\nconst file = $inject.args[1];\n\nfile.value = res.Item;',
        listType: 'text'
      }
    }
  },
  props(_, { t }) {
    return localeProps(t, name + '.props', [
      {
        type: 'select',
        field: 'listType',
        options: localeOptions(t, [
          { label: 'text', value: 'text' },
          {
            label: 'picture',
            value: 'picture'
          },
          {
            label: 'picture-card',
            value: 'picture-card'
          }
        ])
      },
      { type: 'switch', field: 'multiple' },

      {
        type: 'input',
        field: 'accept'
      },
      {
        type: 'inputNumber',
        field: 'limit',
        props: { min: 0 }
      }
    ])
  }
}
