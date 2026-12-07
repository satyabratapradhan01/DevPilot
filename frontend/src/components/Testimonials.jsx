import { TESTIMONIALS } from '../constants';

export default function Testimonials() {
  return (
    <section className="py-24 px-6 bg-[#F8FAFC]">
      <div className="max-w-7xl mx-auto">
        <div className="mb-16 text-center">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-[#0F172A]">Loved by Engineers.</h2>
          <p className="text-[#64748B] max-w-xl mx-auto font-medium">Join thousands of developers who have abandoned slow builders for a code-first experience.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {TESTIMONIALS.map((testimonial) => (
            <div
              key={testimonial.name}
              className="p-8 rounded-2xl bg-[#FFFFFF] border border-[#E2E8F0] shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <p className="text-[#0F172A] text-base leading-relaxed mb-8">
                "{testimonial.content}"
              </p>

              <div className="flex items-center gap-4">
                <img
                  src={testimonial.avatar}
                  alt={testimonial.name}
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-full object-cover border border-[#E2E8F0]"
                />
                <div>
                  <h4 className="text-[#0F172A] font-bold text-sm">{testimonial.name}</h4>
                  <p className="text-[#64748B] text-xs font-mono uppercase tracking-widest">
                    {testimonial.role} @ {testimonial.company}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
