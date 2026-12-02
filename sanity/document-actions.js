export function prioritizeDeleteAction(actions) {
    const deleteAction = actions.find(({ action }) => action === 'delete')

    if (!deleteAction) return actions

    return [deleteAction, ...actions.filter((action) => action !== deleteAction)]
}
