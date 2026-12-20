import globals from 'globals'
export default [{files:['src/*.js'],languageOptions:{ecmaVersion:2024,sourceType:'module',globals:{...globals.browser,__CHECK__:'readonly'}},rules:{'no-undef':'error','no-const-assign':'error','no-unreachable':'error','no-dupe-keys':'error','no-fallthrough':'error'}}]
