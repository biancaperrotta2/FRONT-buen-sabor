type CardLanding = {
    info: string,
    titulo: string,
    imagen: string
}

export const CardLanding = ({info, titulo, imagen}: CardLanding) => {
    return (
        <article className='flex flex-col overflow-hidden rounded-xl bg-carbon-claro ring-1 ring-white/5'>
            <img
                src={`/assets/img/${imagen}.jpeg`}
                alt={titulo}
                className='aspect-[4/3] w-full object-cover'
                loading='lazy'
            />
            <div className='flex flex-1 flex-col gap-2 px-5 py-5'>
                <h3 className='font-display uppercase text-base leading-snug text-pan'>{titulo}</h3>
                <p className='text-sm leading-relaxed text-pan/70'>
                    {info.charAt(0) + info.slice(1).toLowerCase()}
                </p>
            </div>
        </article>
    )
}

export default CardLanding
